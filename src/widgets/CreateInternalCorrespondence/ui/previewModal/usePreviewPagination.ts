import { useLayoutEffect, useState, type RefObject } from "react";
import { sanitizeHtml } from "@shared/lib";
import type { PageOrientation } from "../../types";
import {
  ATOMIC,
  BLOCK_TAGS,
  structuralBreakBefore,
  wordBoundaryBefore,
} from "../../../InternalCorrespondenceIncomingView/lib";
import { PAGE_GAP, type IPreviewStamp } from "./model";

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
  const [pages, setPages] = useState<string[]>([]);
  // Стейт для унифицированного штампа ЭЦП (как для плейсхолдера, так и для вшитого)
  const [activeStamp, setActiveStamp] = useState<IPreviewStamp | null>(null);

  useLayoutEffect(() => {
    const measurer = measureRef.current;
    if (!measurer) return;

    if (!editorHtml || !editorHtml.replace(/<[^>]*>/g, "").trim()) {
      setPages([]);
      setActiveStamp(null);
      return;
    }

    const source = document.createElement("div");
    source.innerHTML = sanitizeHtml(editorHtml);
    source.querySelectorAll("[data-page-spacer]").forEach((n) => n.remove());

    const PAGE_STRIDE = pageHeight + PAGE_GAP;
    let detectedStamp = null;

    // 1. Ищем и изолируем встроенный в HTML штамп ЭЦП (если документ уже подписан)
    const stampNode = source.querySelector<HTMLElement>(
      "[data-signature-stamp='true']",
    );
    if (stampNode) {
      const left = parseFloat(stampNode.style.left) || 0;
      const top = parseFloat(stampNode.style.top) || 0;
      const width = stampNode.style.width || "377px";

      const pageIndex = Math.max(0, Math.floor(top / PAGE_STRIDE));
      const localY = top - pageIndex * PAGE_STRIDE;

      detectedStamp = {
        pageIndex,
        x: left,
        y: localY,
        width,
        html: stampNode.innerHTML,
      };
      stampNode.remove(); // Вырезаем из потока текста, чтобы не ломать пагинацию страниц
    }

    // 2. Если вшитого штампа нет, но активен плавающий плейсхолдер ЭЦП до подписания
    if (!detectedStamp && stampVisible) {
      const pageIndex = Math.max(0, Math.floor(stampPos.y / PAGE_STRIDE));
      const localY = stampPos.y - pageIndex * PAGE_STRIDE;

      detectedStamp = {
        pageIndex,
        x: stampPos.x,
        y: localY,
        width:
          typeof stampSize.width === "number"
            ? `${stampSize.width}px`
            : stampSize.width,
      };
    }

    setActiveStamp(detectedStamp);

    // Если страницы уже разложены редактором — используем их как есть, чтобы
    // предпросмотр был визуально идентичен холсту. Собственную разбивку ниже
    // оставляем как запасной вариант (когда pages не переданы).
    if (providedPages && providedPages.length) {
      // Штамп берём из того же источника, что и страницы — гарантированно
      // совпадает с холстом (и виден на своей странице).
      setActiveStamp(providedStamp ?? null);
      setPages(providedPages);
      onPagesReset();
      return;
    }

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
    setPages(result.length ? result : [source.innerHTML]);
    onPagesReset();
  }, [
    editorHtml,
    providedPages,
    providedStamp,
    contentHeight,
    contentWidth,
    orientation,
    fontSize,
    stampVisible,
    stampPos,
    stampSize,
  ]);

  return { pages, activeStamp };
};
