import React, { useCallback, useEffect, useState } from "react";

import { STAMP_ATTR } from "@entities/correspondence";
import { SPACER_ATTR } from "../../../lib/constants";
import { snapCaretOutOfPageGap } from "../editorClickCaret";
import {
  DS_STAMP_DEFAULT_HEIGHT,
  DS_STAMP_DEFAULT_WIDTH,
} from "../stampGeometry";
import { useStampDrag } from "../useStampDrag";

import type { TAuthorshipView } from "./useAuthorshipView";
import type { TComposeRefs } from "./useComposeRefs";
import type { TDocumentAccess } from "./useDocumentAccess";
import type { TEditorDocState } from "./useEditorDocState";
import type { TPageLayout } from "./usePageLayout";
import type { TSigningState } from "./useSigningState";

type TParams = Pick<TAuthorshipView, "isActiveVersionForSign"> &
  Pick<
    TSigningState,
    | "finalSigner"
    | "setStampVisible"
    | "stampPos"
    | "setStampPos"
    | "stampSize"
    | "setStampSize"
  > &
  Pick<TComposeRefs, "editorRef"> &
  Pick<TPageLayout, "gridEnabled" | "PAGE_STRIDE" | "PAGE_GAP" | "PAGE_PAD_V"> &
  Pick<TEditorDocState, "pageCount"> &
  Pick<TDocumentAccess, "isReadOnly">;

/**
 * Штамп ЭЦП на холсте: вставка и перетаскивание плейсхолдера, зум вшитого
 * штампа, а также клики по холсту вокруг него.
 */
export const useStampControls = ({
  isActiveVersionForSign,
  finalSigner,
  setStampVisible,
  stampPos,
  setStampPos,
  stampSize,
  setStampSize,
  editorRef,
  gridEnabled,
  PAGE_STRIDE,
  PAGE_GAP,
  PAGE_PAD_V,
  pageCount,
  isReadOnly,
}: TParams) => {
  const handleInsertStamp = () => {
    // Место для ЭЦП можно указывать только на версии, выбранной «Для подписи».
    if (!isActiveVersionForSign) return;
    setStampVisible(true);
    setStampPos({ x: 40, y: 40 });
    setStampSize({
      width: DS_STAMP_DEFAULT_WIDTH,
      height: DS_STAMP_DEFAULT_HEIGHT,
    });
  };

  const { handleStampMouseDown, handleStampResizeMouseDown } = useStampDrag({
    editorRef,
    isDsApplied: finalSigner?.dsApplied,
    gridEnabled,
    pageCount,
    pageStride: PAGE_STRIDE,
    pageGap: PAGE_GAP,
    pagePadV: PAGE_PAD_V,
    stampPos,
    setStampPos,
    stampSize,
    setStampSize,
  });

  // Просмотр вшитого штампа ЭЦП в полном размере (после подписания). Штамп в теле
  // письма — это <img> с data-URI SVG; по клику берём его src и показываем крупно
  // в модалке-оверлее. Ничего в body не добавляем и не исполняем — фича живёт
  // только в слое отображения (как зум в карточке «Подписывающий»).
  const [zoomedStampSrc, setZoomedStampSrc] = useState<string | null>(null);

  const handleCanvasStampZoom = useCallback((e: React.MouseEvent) => {
    const stamp = (e.target as HTMLElement)?.closest?.(
      `[${STAMP_ATTR}]`,
    ) as HTMLElement | null;
    if (!stamp) return;
    const src = stamp.querySelector("img")?.getAttribute("src");
    if (src) setZoomedStampSrc(src);
  }, []);

  useEffect(() => {
    if (!zoomedStampSrc) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setZoomedStampSrc(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomedStampSrc]);

  // Остаток листа под последней строкой (и промежуток до следующего листа) —
  // служебная распорка, а не область набора: курсор над ней — стрелка, а
  // mousedown гасим, чтобы браузер не ставил туда каретку даже на мгновение.
  // Без этого каретка «проваливалась» в пустоту распорки и набранный там символ
  // оказывался вне печатной области до следующей пагинации.
  const handleEditorMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement | null)?.closest?.(`[${SPACER_ATTR}]`))
      e.preventDefault();
  }, []);

  // Клик по холсту: зум вшитого штампа ЭЦП плюс подстраховка каретки на случай,
  // если браузер всё же оставил её вне текста (см. snapCaretOutOfPageGap).
  const handleEditorClick = useCallback(
    (e: React.MouseEvent) => {
      handleCanvasStampZoom(e);
      if (isReadOnly) return;
      // Клик по распорке погашен в mousedown — каретка не двигалась, править
      // нечего (иначе снап уводил бы её от того места, где она стояла).
      if ((e.target as HTMLElement | null)?.closest?.(`[${SPACER_ATTR}]`)) return;
      const editor = editorRef.current;
      if (editor) snapCaretOutOfPageGap(editor, e.clientY);
    },
    [handleCanvasStampZoom, isReadOnly, editorRef],
  );

  return {
    handleInsertStamp,
    handleStampMouseDown,
    handleStampResizeMouseDown,
    zoomedStampSrc,
    setZoomedStampSrc,
    handleEditorMouseDown,
    handleEditorClick,
  };
};
