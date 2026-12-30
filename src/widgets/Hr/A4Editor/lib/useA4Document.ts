import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { collectEditorPages, useEditorCore, useEditorPagination } from "@entities/correspondence";
import type { IDocumentContent } from "../../Documents/model";
import type { IBlank } from "../../Settings/blanks/model";
import {
  MARGIN_PX,
  PAGE_HEIGHT,
  PAGE_STRIDE,
  PAGE_WIDTH,
  type IA4EditorHandle,
} from "../model";
import { normalizeHtml } from "./html";
import { printA4 } from "./print";
import { useA4Commands } from "./useA4Commands";
import { useBlankSpace } from "./useBlankSpace";
import { useSelectionFormat } from "./useSelectionFormat";

const noop = () => undefined;

interface IParams {
  ref?: Ref<IA4EditorHandle>;
  initialContent: IDocumentContent;
  /** Бланк, который сейчас должен стоять на листе. */
  getBlank: (blankId: string | null) => IBlank | null;
}

/** Состояние листа: текст, бланк, поля, сравнение с сохранённым и печать. */
export const useA4Document = ({ ref, initialContent, getBlank }: IParams) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const blankRef = useRef<HTMLDivElement>(null);
  const paginateEditorRef = useRef<(() => number) | null>(null);
  const lastPaginatedHeightRef = useRef(0);
  const viewScaleRef = useRef(1);

  const [initial] = useState<IDocumentContent>(() => ({
    ...initialContent,
    html: normalizeHtml(initialContent.html),
  }));
  const [saved, setSaved] = useState(initial);
  const [html, setHtml] = useState(initial.html);
  const [blankId, setBlankId] = useState(initial.blankId);
  const [margins, setMargins] = useState(initial.margins);
  const [pageCount, setPageCount] = useState(1);
  const [fontSize, setFontSize] = useState("");

  const margin = MARGIN_PX[margins];
  const contentHeight = PAGE_HEIGHT - margin * 2;
  const blank = getBlank(blankId);
  const { offset, reserve } = useBlankSpace(blankRef, blank, margin);

  // До эффектов ядра: история отмен начинается с уже открытого текста.
  useLayoutEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = initial.html;
  }, [initial]);

  const core = useEditorCore({
    editorRef,
    paginateEditorRef,
    lastPaginatedHeightRef,
    CONTENT_HEIGHT: contentHeight,
    PAGE_STRIDE,
    setPageCount,
    setEditorContent: setHtml,
    setFontSize,
    setShowFontSizeDropdown: noop,
    setHasLocalEdits: noop,
    viewScaleRef,
    firstPageReserve: reserve,
    keepSelection: true,
  });
  useEditorPagination({
    editorRef,
    paginateEditorRef,
    lastPaginatedHeightRef,
    paginateEditor: core.paginateEditor,
    editorContent: html,
    pageCount,
    setPageCount,
    orientation: "portrait",
    marginLeft: margin,
    marginRight: margin,
    firstPageOffset: offset,
  });
  const { format, refresh } = useSelectionFormat(editorRef);
  const commands = useA4Commands(editorRef, core, refresh);

  const setContent = (content: IDocumentContent) => {
    const editor = editorRef.current;
    if (!editor) return;
    core.commitHistoryNow();
    core.runWithoutHistory(() => {
      editor.innerHTML = normalizeHtml(content.html);
    });
    core.syncEditorAfterDomEdit();
    setBlankId(content.blankId);
    setMargins(content.margins);
  };

  const print = () => {
    const editor = editorRef.current;
    if (!editor) return;
    core.paginateEditor();
    printA4({
      pages: collectEditorPages(editor, {
        pageWidth: PAGE_WIDTH,
        pagePadV: margin,
        pageStride: PAGE_STRIDE,
        marginLeft: margin,
        marginRight: margin,
      }),
      margin,
      blank: blankRef.current,
    });
  };

  useImperativeHandle(ref, () => ({
    getContent: () => ({ html: core.getCleanEditorHtml(), blankId, margins }),
    setContent,
    reset: () => setContent(saved),
    markSaved: setSaved,
    print,
  }));

  return {
    editorRef,
    blankRef,
    viewScaleRef,
    core,
    commands,
    format,
    fontSize,
    html,
    blankId,
    setBlankId,
    margins,
    setMargins,
    margin,
    contentHeight,
    offset,
    blank,
    pageCount,
    isDirty: html !== saved.html || blankId !== saved.blankId || margins !== saved.margins,
  };
};

export type TA4Document = ReturnType<typeof useA4Document>;
