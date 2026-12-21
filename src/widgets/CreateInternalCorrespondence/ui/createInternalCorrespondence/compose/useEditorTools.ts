import { useEffect } from "react";

import { buildFragmentFromHtml } from "../editorFragments";
import { useParagraphSettings } from "../paragraphDialog";
import { useEditorClipboard } from "../useEditorClipboard";
import { useEditorCommands } from "../useEditorCommands";
import { useEditorKeyDown } from "../useEditorKeyDown";
import { useWordImport } from "../useWordImport";

import type { TComposeRefs } from "./useComposeRefs";
import type { TEditorCore } from "./useEditorCore";
import type { TEditorDocState } from "./useEditorDocState";
import type { TPageLayout } from "./usePageLayout";

type TParams = Pick<TComposeRefs, "editorRef"> &
  Pick<
    TEditorCore,
    | "undoEdit"
    | "redoEdit"
    | "syncEditorAfterDomEdit"
    | "commitHistoryNow"
    | "execCmd"
    | "refreshActiveFmt"
  > &
  Pick<TPageLayout, "PAGE_STRIDE"> &
  Pick<TEditorDocState, "pageCount" | "pageToDelete" | "setPageToDelete">;

/** Клавиатура, команды листов, диалог абзаца, импорт Word и буфер обмена. */
export const useEditorTools = ({
  editorRef,
  undoEdit,
  redoEdit,
  syncEditorAfterDomEdit,
  commitHistoryNow,
  execCmd,
  refreshActiveFmt,
  PAGE_STRIDE,
  pageCount,
  pageToDelete,
  setPageToDelete,
}: TParams) => {
  const handleEditorKeyDown = useEditorKeyDown({
    editorRef,
    undoEdit,
    redoEdit,
    syncEditorAfterDomEdit,
    commitHistoryNow,
    execCmd,
  });

  const { insertPageBreak, deletePage, insertFragmentAtCaret } =
    useEditorCommands({
      editorRef,
      pageStride: PAGE_STRIDE,
      syncEditorAfterDomEdit,
      commitHistoryNow,
      setPageToDelete,
    });

  const {
    paragraphDialogOpen,
    paragraphInitialFormat,
    paragraphLevelDisabled,
    openParagraphDialog,
    closeParagraphDialog,
    applyParagraphFormat,
  } = useParagraphSettings({
    editorRef,
    syncEditorAfterDomEdit,
    commitHistoryNow,
    refreshActiveFmt,
  });

  // Закрываем подтверждение удаления, если страниц стало меньше
  useEffect(() => {
    if (pageToDelete !== null && pageToDelete >= pageCount) {
      setPageToDelete(null);
    }
  }, [pageCount, pageToDelete, setPageToDelete]);

  const {
    importingWord,
    isDraggingWord,
    handleImportWord,
    handleEditorDrop,
    handleEditorDragOver,
    handleEditorDragLeave,
  } = useWordImport({ buildFragmentFromHtml, insertFragmentAtCaret });

  useEditorClipboard({
    editorRef,
    insertFragmentAtCaret,
    syncEditorAfterDomEdit,
    commitHistoryNow,
  });

  useEffect(() => {
    document.execCommand("styleWithCSS", false, "true");
    // Единая модель «абзаца»: Enter должен создавать <p>, а не <div> (Chrome по
    // умолчанию делает <div>, Firefox — <br>). Выравнивает браузеры на <p> —
    // тот же тег, что приходит из вставки/импорта Word (см. модель блоков 4.9).
    document.execCommand("defaultParagraphSeparator", false, "p");
  }, []);

  return {
    handleEditorKeyDown,
    insertPageBreak,
    deletePage,
    paragraphDialogOpen,
    paragraphInitialFormat,
    paragraphLevelDisabled,
    openParagraphDialog,
    closeParagraphDialog,
    applyParagraphFormat,
    importingWord,
    isDraggingWord,
    handleImportWord,
    handleEditorDrop,
    handleEditorDragOver,
    handleEditorDragLeave,
  };
};
