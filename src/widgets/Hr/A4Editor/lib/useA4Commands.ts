import { useEffect, type RefObject } from "react";
import {
  useEditorClipboard,
  useEditorCommands,
  useEditorKeyDown,
  useParagraphSettings,
  type TEditorCore,
} from "@entities/correspondence";
import { PAGE_STRIDE, type TBlockStyle } from "../model";
import {
  applyBlockStyle,
  clearFormatting,
  editBlocks,
  insertLine,
  isInList,
  isInTable,
  shiftIndent,
} from "./blockEdits";
import { toPixels } from "./points";
import type { TTextAlign } from "./useSelectionFormat";

const noop = () => undefined;
const ALIGN_COMMANDS: Record<TTextAlign, string> = {
  left: "justifyLeft",
  center: "justifyCenter",
  right: "justifyRight",
  justify: "justifyFull",
};

/** Команды панели и клавиатуры. Каждая — один шаг отмены. */
export const useA4Commands = (
  editorRef: RefObject<HTMLDivElement | null>,
  core: TEditorCore,
  refreshFormat: () => void,
) => {
  const { syncEditorAfterDomEdit, commitHistoryNow, refreshActiveFmt, undoEdit, redoEdit } = core;

  const handleKeyDown = useEditorKeyDown({
    editorRef,
    undoEdit,
    redoEdit,
    syncEditorAfterDomEdit,
    commitHistoryNow,
    execCmd: core.execCmd,
  });
  const { insertPageBreak, insertFragmentAtCaret } = useEditorCommands({
    editorRef,
    pageStride: PAGE_STRIDE,
    syncEditorAfterDomEdit,
    commitHistoryNow,
    setPageToDelete: noop,
  });
  useEditorClipboard({ editorRef, insertFragmentAtCaret, syncEditorAfterDomEdit, commitHistoryNow });
  const paragraph = useParagraphSettings({
    editorRef,
    syncEditorAfterDomEdit,
    commitHistoryNow,
    refreshActiveFmt,
  });

  useEffect(() => {
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand("defaultParagraphSeparator", false, "p");
  }, []);

  const exec = (command: string, value?: string) => {
    core.execCmd(command, value);
    refreshFormat();
  };

  const edit = (change: (editor: HTMLElement) => void) => {
    const editor = editorRef.current;
    if (!editor?.isContentEditable) return;
    commitHistoryNow();
    editor.focus();
    core.runWithoutHistory(() => change(editor));
    syncEditorAfterDomEdit();
    refreshActiveFmt();
    refreshFormat();
  };

  const setBlockCss = (property: string, value: string) =>
    edit((editor) => editBlocks(editor, (block) => block.style.setProperty(property, value)));

  const setAlign = (align: TTextAlign) => {
    const editor = editorRef.current;
    if (editor && isInTable(editor)) exec(ALIGN_COMMANDS[align]);
    else setBlockCss("text-align", align);
  };

  const moveIndent = (direction: 1 | -1) => {
    const editor = editorRef.current;
    if (editor && isInList(editor)) exec(direction > 0 ? "indent" : "outdent");
    else edit((target) => editBlocks(target, (block) => shiftIndent(block, direction)));
  };

  return {
    handleKeyDown,
    paragraph,
    insertPageBreak,
    exec,
    undo: () => {
      undoEdit();
      refreshFormat();
    },
    redo: () => {
      redoEdit();
      refreshFormat();
    },
    setBlockStyle: (style: TBlockStyle) =>
      edit((editor) => editBlocks(editor, (block) => applyBlockStyle(block, style))),
    setFontSize: (points: string) => {
      core.handleFontSize(toPixels(points));
      refreshFormat();
    },
    setAlign,
    setLineHeight: (value: string) => setBlockCss("line-height", value),
    moveIndent,
    clear: () => edit(clearFormatting),
    insertLine: () => edit(insertLine),
  };
};

export type TA4Commands = ReturnType<typeof useA4Commands>;
