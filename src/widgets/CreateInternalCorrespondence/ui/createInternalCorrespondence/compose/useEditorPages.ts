import { useCallback } from "react";

import { STAMP_ATTR } from "@entities/correspondence";
import {
  EDITOR_BASE_FONT_SIZE,
  PAGE_BREAK_ATTR,
  SPACER_ATTR,
} from "../../../lib/constants";
import { wrapBareTopLevelNodes } from "../editorCaret";
import { printDocumentPages } from "../printDocument";

import { padPagesForStamp } from "./padPagesForStamp";
import type { TComposeRefs } from "./useComposeRefs";
import type { TPageLayout } from "./usePageLayout";
import type { TSigningState } from "./useSigningState";

type TParams = Pick<TComposeRefs, "editorRef"> &
  Pick<
    TPageLayout,
    | "PAGE_WIDTH"
    | "PAGE_HEIGHT"
    | "PAGE_PAD_V"
    | "PAGE_STRIDE"
    | "marginLeft"
    | "marginRight"
    | "orientation"
  > &
  Pick<TSigningState, "stampVisible" | "finalSigner" | "stampPos" | "stampSize">;

/** Страницы холста и штамп ЭЦП для предпросмотра, печати и области навигации. */
export const useEditorPages = ({
  editorRef,
  PAGE_WIDTH,
  PAGE_HEIGHT,
  PAGE_PAD_V,
  PAGE_STRIDE,
  marginLeft,
  marginRight,
  orientation,
  stampVisible,
  finalSigner,
  stampPos,
  stampSize,
}: TParams) => {
  // Печать документа: используем скрытый iframe и @page margin:0, чтобы браузер
  // НЕ добавлял свои колонтитулы (URL, дату, заголовок). Поля задаём через padding.
  // Единый источник постраничной разбивки: берём УЖЕ разложенный в редакторе DOM
  // и группируем блоки по страницам по их offsetTop. Так и предпросмотр, и печать
  // получают ровно то же содержимое на тех же страницах, что и холст редактора.
  // Каждый блок позиционируем АБСОЛЮТНО по его реальному offsetTop в редакторе —
  // так предпросмотр/печать не перетекают контент заново (без распорок), а
  // повторяют холст пиксель-в-пиксель. Иначе блоки «сползали» и часть текста
  // (например, нижний колонтитул) терялась при печати.
  const getEditorPages = useCallback((options?: { readOnly?: boolean }): string[] => {
    const editor = editorRef.current;
    if (!editor) return [];
    // «Голый» текст верхнего уровня заворачиваем в блок, иначе он не попадёт ни
    // на одну страницу (перебираем только element-детей) и пропадёт из
    // предпросмотра/печати — как было с одиночной цифрой, набранной в редактор.
    // Эскизы области навигации просят readOnly: они пересобираются прямо во
    // время набора, а обёртка двигает узлы и может утащить за собой каретку.
    // Такой «голый» текст — редкое переходное состояние, в эскиз он не попадёт.
    if (!options?.readOnly) wrapBareTopLevelNodes(editor);
    const contentWidth = PAGE_WIDTH - marginLeft - marginRight;
    const buckets: string[][] = [];
    Array.from(editor.children).forEach((child) => {
      const el = child as HTMLElement;
      if (
        el.hasAttribute(SPACER_ATTR) ||
        el.hasAttribute(PAGE_BREAK_ATTR) ||
        el.hasAttribute(STAMP_ATTR) ||
        getComputedStyle(el).position === "absolute"
      )
        return;
      const top = el.offsetTop;
      const page = Math.max(0, Math.floor(top / PAGE_STRIDE));
      // y внутри листа = поле сверху + смещение от начала страницы
      const localTop = PAGE_PAD_V + (top - page * PAGE_STRIDE);
      // вертикальные внешние отступы обнуляем — позицию задаёт top
      const clone = el.cloneNode(true) as HTMLElement;
      clone.style.marginTop = "0";
      clone.style.marginBottom = "0";
      (buckets[page] ||= []).push(
        `<div style="position:absolute;left:${marginLeft}px;top:${localTop}px;width:${contentWidth}px;box-sizing:border-box;">${clone.outerHTML}</div>`,
      );
    });
    const pages: string[] = [];
    for (let i = 0; i < buckets.length; i++)
      pages.push((buckets[i] || []).join(""));
    return pages.length ? pages : [""];
  }, [PAGE_WIDTH, marginLeft, marginRight, PAGE_PAD_V, PAGE_STRIDE, editorRef]);

  const getEditorPagesReadOnly = useCallback(
    () => getEditorPages({ readOnly: true }),
    [getEditorPages],
  );

  // Позиция вшитого штампа ЭЦП относительно своей страницы (для печати).
  const getEmbeddedStampInfo = useCallback(() => {
    const editor = editorRef.current;
    const stamp = editor?.querySelector<HTMLElement>(`[${STAMP_ATTR}]`);
    if (!stamp) return null;
    const x = parseFloat(stamp.style.left) || 0;
    const top = parseFloat(stamp.style.top) || 0;
    const pageIndex = Math.max(0, Math.floor(top / PAGE_STRIDE));
    return {
      pageIndex,
      x,
      y: top - pageIndex * PAGE_STRIDE,
      width: stamp.style.width || "377px",
      html: stamp.innerHTML,
    };
  }, [PAGE_STRIDE, editorRef]);

  // Штамп ЭЦП для предпросмотра: уже вшитый рисунок ИЛИ плавающий плейсхолдер до
  // подписания. Считаем из той же live-DOM, что и страницы, — поэтому штамп в
  // предпросмотре всегда совпадает со страницей холста.
  const getPreviewStamp = useCallback(():
    | { pageIndex: number; x: number; y: number; width: string; html?: string }
    | null => {
    const embedded = getEmbeddedStampInfo();
    if (embedded) return embedded;
    if (stampVisible && finalSigner?.dsApplied) {
      const pageIndex = Math.max(0, Math.floor(stampPos.y / PAGE_STRIDE));
      return {
        pageIndex,
        x: stampPos.x,
        y: stampPos.y - pageIndex * PAGE_STRIDE,
        width:
          typeof stampSize.width === "number"
            ? `${stampSize.width}px`
            : stampSize.width,
      };
    }
    return null;
  }, [
    getEmbeddedStampInfo,
    stampVisible,
    finalSigner,
    stampPos,
    stampSize,
    PAGE_STRIDE,
  ]);

  const handlePrint = () => {
    const stamp = getEmbeddedStampInfo();
    printDocumentPages({
      pages: padPagesForStamp(getEditorPages(), stamp),
      stamp,
      isLandscape: orientation === "landscape",
      pageWidth: PAGE_WIDTH,
      pageHeight: PAGE_HEIGHT,
      fontSize: String(EDITOR_BASE_FONT_SIZE),
      marginLeft,
      pagePadV: PAGE_PAD_V,
    });
  };

  return {
    getEditorPages,
    getEditorPagesReadOnly,
    getPreviewStamp,
    handlePrint,
  };
};
