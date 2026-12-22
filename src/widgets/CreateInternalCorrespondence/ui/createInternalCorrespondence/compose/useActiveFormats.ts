import { useCallback, useEffect, useState } from "react";

import { getSelectionFontSize } from "../editorFontSize";

import type { TComposeRefs } from "./useComposeRefs";
import type { TEditorDocState } from "./useEditorDocState";

type TParams = Pick<TComposeRefs, "editorRef"> & Pick<TEditorDocState, "setFontSize">;

export const useActiveFormats = ({ editorRef, setFontSize }: TParams) => {
  // Подсветка активных кнопок тулбара: какие форматы применены к текущему
  // выделению/каретке. Обновляется по selectionchange и после execCmd.
  const [activeFmt, setActiveFmt] = useState<Record<string, boolean>>({});
  const refreshActiveFmt = useCallback(() => {
    const editor = editorRef.current;
    const sel = window.getSelection();
    // Выделение вне редактора (или редактор readonly) — гасим всю подсветку.
    if (
      !editor ||
      !editor.isContentEditable ||
      !sel ||
      sel.rangeCount === 0 ||
      !editor.contains(sel.anchorNode)
    ) {
      setActiveFmt((prev) => (Object.keys(prev).length ? {} : prev));
      return;
    }

    const detectedFontSize = getSelectionFontSize(editor);
    setFontSize((prev) => (prev === detectedFontSize ? prev : detectedFontSize));

    const q = (cmd: string) => {
      try {
        return document.queryCommandState(cmd);
      } catch {
        return false;
      }
    };
    let block: string;
    try {
      block = (document.queryCommandValue("formatBlock") || "").toLowerCase();
    } catch {
      block = "";
    }
    const next: Record<string, boolean> = {
      bold: q("bold"),
      italic: q("italic"),
      underline: q("underline"),
      strikeThrough: q("strikeThrough"),
      justifyLeft: q("justifyLeft"),
      justifyCenter: q("justifyCenter"),
      justifyRight: q("justifyRight"),
      justifyFull: q("justifyFull"),
      insertUnorderedList: q("insertUnorderedList"),
      insertOrderedList: q("insertOrderedList"),
      h1: block === "h1",
      h2: block === "h2",
    };
    // Меняем стейт только при реальном отличии — selectionchange частит.
    setActiveFmt((prev) => {
      const keys = Object.keys(next);
      const same =
        keys.length === Object.keys(prev).length &&
        keys.every((k) => prev[k] === next[k]);
      return same ? prev : next;
    });
  }, [editorRef, setFontSize]);

  useEffect(() => {
    // При выделении мышью событие приходит чаще кадра, а каждый опрос — это
    // дюжина queryCommandState: опрашиваем раз за кадр.
    let raf = 0;
    const scheduleRefresh = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        refreshActiveFmt();
      });
    };
    document.addEventListener("selectionchange", scheduleRefresh);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("selectionchange", scheduleRefresh);
    };
  }, [refreshActiveFmt]);

  return { activeFmt, refreshActiveFmt };
};
