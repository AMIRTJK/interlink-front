import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { sanitizeHtml } from "@shared/lib";
import type { PageOrientation } from "../../types";
import {
  ATOMIC,
  BLOCK_TAGS,
  structuralBreakBefore,
  wordBoundaryBefore,
} from "../../../InternalCorrespondenceIncomingView/lib";
import type { IPreviewStamp } from "./model";
import { extractPreviewStamp } from "./extractPreviewStamp";

const EMPTY_PAGES: string[] = [];

interface IMeasuredPreview {
  pages: string[];
  activeStamp: IPreviewStamp | null;
}

interface IProps {
  measureRef: RefObject<HTMLDivElement | null>;
  editorHtml: string;
  providedPages?: string[];
  providedStamp?: IPreviewStamp | null;
  pageHeight: number;
  contentHeight: number;
  contentWidth: number;
  orientation: PageOrientation;
  fontSize: number;
  stampVisible: boolean;
  stampPos: { x: number; y: number };
  stampSize: { width: number; height: "auto" | number };
  onPagesReset: () => void;
}

export const usePreviewPagination = ({
  measureRef,
  editorHtml,
  providedPages,
  providedStamp,
  pageHeight,
  contentHeight,
  contentWidth,
  orientation,
  fontSize,
  stampVisible,
  stampPos,
  stampSize,
  onPagesReset,
}: IProps) => {
  const [measured, setMeasured] = useState<IMeasuredPreview>({
    pages: EMPTY_PAGES,
    activeStamp: null,
  });
  const onPagesResetRef = useRef(onPagesReset);

  useEffect(() => {
    onPagesResetRef.current = onPagesReset;
  }, [onPagesReset]);

  const isEmptyHtml = !editorHtml || !editorHtml.replace(/<[^>]*>/g, "").trim();
  const hasProvidedPages = Boolean(providedPages && providedPages.length > 0);

  useLayoutEffect(() => {
    if (isEmptyHtml) return;

    // Если страницы уже разложены редактором — используем их напрямую при рендере,
    // здесь лишь сбрасываем текущую страницу на первую.
    if (hasProvidedPages) {
      onPagesResetRef.current();
      return;
    }

    const frameId = requestAnimationFrame(() => {
      const measurer = measureRef.current;
      if (!measurer) return;

      const source = document.createElement("div");
      source.innerHTML = sanitizeHtml(editorHtml);
      source.querySelectorAll("[data-page-spacer]").forEach((n) => n.remove());

      const detectedStamp = extractPreviewStamp({
        source,
        pageHeight,
        stampVisible,
        stampPos,
        stampSize,
      });

      // Разделение контента на страницы
      const blocks: HTMLElement[] = [];
      let inlineBuf: Node[] = [];
      const flushInline = () => {
        if (!inlineBuf.length) return;
        const div = document.createElement("div");
        inlineBuf.forEach((n) => div.appendChild(n));
        if ((div.textContent || "").trim() || div.querySelector("img,br")) {
          blocks.push(div);
        }
        inlineBuf = [];
      };
      Array.from(source.childNodes).forEach((node) => {
        const isBlockEl =
          node.nodeType === Node.ELEMENT_NODE &&
          BLOCK_TAGS.has((node as HTMLElement).tagName);
        if (isBlockEl) {
          flushInline();
          blocks.push(node as HTMLElement);
        } else {
          inlineBuf.push(node);
        }
      });
      flushInline();

      const result: string[] = [];
      measurer.innerHTML = "";
      const fits = () => measurer.scrollHeight <= contentHeight;
      const flush = () => {
        if (measurer.innerHTML.trim()) {
          result.push(measurer.innerHTML);
          measurer.innerHTML = "";
        }
      };

      const splitOversized = (el: HTMLElement) => {
        const full = el.textContent || "";
        const n = full.length;
        let start = 0;
        let guard = 0;
        while (start < n && guard++ < 5000) {
          measurer.innerHTML = "";
          const chunk = el.cloneNode(false) as HTMLElement;
          measurer.appendChild(chunk);

          let lo = start + 1;
          let hi = n;
          let best = start + 1;
          while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            chunk.textContent = full.slice(start, mid);
            if (fits()) {
              best = mid;
              lo = mid + 1;
            } else {
              hi = mid - 1;
            }
          }
          // Слово не рвём между листами: отступаем к ближайшей законной границе —
          // пробел/дефис в тексте либо структурный перенос строки (<br>, конец
          // вложенного блока; в тексте они не дают ни одного символа, поэтому
          // ищутся по исходному блоку). Границы нет — слово шире целой страницы,
          // тогда режем по буквам, иначе его негде разместить.
          const safeCut = Math.max(
            wordBoundaryBefore(full, best, start),
            structuralBreakBefore(el, full, best, start),
          );
          if (safeCut > start) best = safeCut;

          chunk.textContent = full.slice(start, best);
          result.push(measurer.innerHTML);
          measurer.innerHTML = "";
          start = best;
        }
      };

      for (const block of blocks) {
        if (block.hasAttribute("data-page-break")) {
          if (measurer.innerHTML.trim()) flush();
          else result.push("<div><br></div>");
          continue;
        }

        const clone = block.cloneNode(true) as HTMLElement;
        measurer.appendChild(clone);

        if (fits()) continue;

        if (measurer.childNodes.length > 1) {
          measurer.removeChild(clone);
          flush();
          measurer.appendChild(clone);
          if (fits()) continue;
        }

        const tag = clone.tagName;
        if (!ATOMIC.has(tag) && (clone.textContent || "").trim()) {
          measurer.removeChild(clone);
          splitOversized(clone);
        }
      }

      flush();
      setMeasured({
        pages: result.length ? result : [source.innerHTML],
        activeStamp: detectedStamp,
      });
      onPagesResetRef.current();
    });

    return () => cancelAnimationFrame(frameId);
  }, [
    isEmptyHtml,
    hasProvidedPages,
    measureRef,
    editorHtml,
    providedPages,
    providedStamp,
    pageHeight,
    contentHeight,
    contentWidth,
    orientation,
    fontSize,
    stampVisible,
    stampPos,
    stampSize,
  ]);

  if (isEmptyHtml) {
    return { pages: EMPTY_PAGES, activeStamp: null };
  }
  if (hasProvidedPages && providedPages) {
    return { pages: providedPages, activeStamp: providedStamp ?? null };
  }
  return measured;
};
