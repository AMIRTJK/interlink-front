import { useEffect, useRef } from "react";

import {
  FWD_ATTR,
  buildForwardQuoteNodes,
  hasForwardQuote,
  removeForwardQuote,
} from "../forwardQuote";

import type { TComposeRefs } from "./useComposeRefs";
import type { TComposeSource } from "./useComposeSource";
import type { TDocumentAccess } from "./useDocumentAccess";
import type { TEditorCore } from "@entities/correspondence";
import type { TEditorDocState } from "./useEditorDocState";
import type { TSideModes } from "./useSideModes";

type TParams = Pick<TComposeSource, "panelMode" | "panelSource" | "panelSourceBody"> &
  Pick<TDocumentAccess, "isReadOnly"> &
  Pick<TComposeRefs, "editorRef" | "paginateEditorRef"> &
  Pick<TSideModes, "showOriginalLetterSides"> &
  Pick<TEditorDocState, "editorContent" | "setEditorContent" | "setPageCount"> &
  Pick<TEditorCore, "getCleanEditorHtml" | "resetHistory">;

export const useForwardQuoteSync = ({
  panelMode,
  panelSource,
  panelSourceBody,
  isReadOnly,
  editorRef,
  paginateEditorRef,
  showOriginalLetterSides,
  editorContent,
  setEditorContent,
  setPageCount,
  getCleanEditorHtml,
  resetHistory,
}: TParams) => {
  // ===== Пересылка: цитата исходного письма в холсте =====
  // «Перенаправить» кладёт входящее письмо прямо в холст (сверху остаётся место
  // под свой текст, ниже разделитель и само письмо) — как это делает Outlook.
  // Исключение — режим просмотра входящего письма: там оригинал уже открыт на
  // боковом холсте, и в основной холст мы не добавляем ничего.
  //
  // Отслеживаем именно ПЕРЕКЛЮЧЕНИЕ режима: вставлять цитату на каждое
  // изменение текста нельзя, иначе она возвращалась бы сразу после того, как
  // пользователь сам её удалил.
  const forwardSyncedModeRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (panelMode !== "forward" || isReadOnly) return;
    const editor = editorRef.current;
    if (!editor || !panelSourceBody) return;

    const modeChanged = forwardSyncedModeRef.current !== showOriginalLetterSides;
    forwardSyncedModeRef.current = showOriginalLetterSides;

    const afterMutation = () => {
      setEditorContent(getCleanEditorHtml());
      if (paginateEditorRef.current) setPageCount(paginateEditorRef.current());
      resetHistory();
    };

    if (showOriginalLetterSides) {
      // Цитата могла приехать из сохранённого черновика — убираем её здесь же,
      // а не только на переключении режима.
      if (removeForwardQuote(editor)) afterMutation();
      return;
    }

    if (!modeChanged || hasForwardQuote(editor)) return;

    const nodes = buildForwardQuoteNodes(
      {
        sender: panelSource?.senderName || panelSource?.creator?.full_name || "",
        date: panelSource?.date || "",
        subject: panelSource?.subject || "",
        inboundNumber: panelSource?.inboundNumber || "",
      },
      panelSourceBody,
    );
    if (!nodes.length) return;

    // Свой текст пишется НАД цитатой, поэтому если холст пуст — заводим пустой
    // абзац сверху и ставим в него курсор (как курсор Outlook при пересылке).
    const ownBlocks = Array.from(editor.children).filter(
      (el) => !(el as HTMLElement).hasAttribute(FWD_ATTR),
    );
    let caretTarget: HTMLElement | null = null;
    if (!ownBlocks.length) {
      const p = document.createElement("p");
      p.appendChild(document.createElement("br"));
      editor.insertBefore(p, editor.firstChild);
      caretTarget = p;
    }
    nodes.forEach((n) => editor.appendChild(n));
    afterMutation();

    if (caretTarget) {
      const range = document.createRange();
      range.setStart(caretTarget, 0);
      range.collapse(true);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [
    panelMode,
    isReadOnly,
    showOriginalLetterSides,
    panelSourceBody,
    panelSource?.senderName,
    panelSource?.creator?.full_name,
    panelSource?.date,
    panelSource?.subject,
    panelSource?.inboundNumber,
    editorContent,
    getCleanEditorHtml,
    resetHistory,
    editorRef,
    paginateEditorRef,
    setEditorContent,
    setPageCount,
  ]);
};
