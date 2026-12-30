import { useCallback } from "react";

import {
  collectEditorPages,
  EDITOR_BASE_FONT_SIZE,
  printDocumentPages,
  STAMP_ATTR,
} from "@entities/correspondence";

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
    return collectEditorPages(editor, {
      pageWidth: PAGE_WIDTH,
      pagePadV: PAGE_PAD_V,
      pageStride: PAGE_STRIDE,
      marginLeft,
      marginRight,
      isReadOnly: options?.readOnly,
    });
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
