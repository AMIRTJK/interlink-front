import { useCallback, useEffect, useState, type RefObject } from "react";
import { BASE_FONT_SIZE, BASE_LINE_HEIGHT, type TBlockStyle } from "../model";

export type TTextAlign = "left" | "center" | "right" | "justify";

export interface ISelectionFormat {
  block: TBlockStyle;
  font: string;
  lineHeight: string;
  align: TTextAlign;
  isSuperscript: boolean;
  isSubscript: boolean;
}

const INITIAL: ISelectionFormat = {
  block: "body",
  font: "Times New Roman",
  lineHeight: String(BASE_LINE_HEIGHT),
  align: "left",
  isSuperscript: false,
  isSubscript: false,
};

const BLOCK_SELECTOR = "li,p,h1,h2,h3,h4,h5,h6,td,th,div,blockquote,pre";

const toAlign = (value: string): TTextAlign => {
  if (value === "center" || value === "justify") return value;
  return value === "right" || value === "end" ? "right" : "left";
};

const toBlockStyle = (tag: string): TBlockStyle =>
  tag === "H1" ? "1" : tag === "H2" ? "2" : tag === "H3" ? "3" : "body";

const readFormat = (editor: HTMLElement): ISelectionFormat | null => {
  const node = window.getSelection()?.focusNode;
  if (!node || !editor.contains(node)) return null;
  const element = node instanceof HTMLElement ? node : node.parentElement;
  if (!element || element === editor) return null;
  const block = element.closest<HTMLElement>(BLOCK_SELECTOR);
  if (!block || block === editor || !editor.contains(block)) return null;

  const blockStyle = getComputedStyle(block);
  const fontSize = parseFloat(blockStyle.fontSize) || BASE_FONT_SIZE;
  const ratio = (parseFloat(blockStyle.lineHeight) || fontSize * BASE_LINE_HEIGHT) / fontSize;
  const [font = ""] = getComputedStyle(element).fontFamily.split(",");
  return {
    block: toBlockStyle(block.tagName),
    font: font.trim().replace(/^["']|["']$/g, ""),
    lineHeight: String(Math.round(ratio * 100) / 100),
    align: toAlign(blockStyle.textAlign),
    isSuperscript: document.queryCommandState("superscript"),
    isSubscript: document.queryCommandState("subscript"),
  };
};

const isSame = (a: ISelectionFormat, b: ISelectionFormat) =>
  a.block === b.block &&
  a.font === b.font &&
  a.lineHeight === b.lineHeight &&
  a.align === b.align &&
  a.isSuperscript === b.isSuperscript &&
  a.isSubscript === b.isSubscript;

/** Оформление под курсором, которого не отслеживает ядро; вне листа — последнее известное. */
export const useSelectionFormat = (editorRef: RefObject<HTMLDivElement | null>) => {
  const [format, setFormat] = useState(INITIAL);

  // useCallback нужен по смыслу: функция — зависимость подписки ниже.
  const refresh = useCallback(() => {
    const next = editorRef.current && readFormat(editorRef.current);
    if (next) setFormat((current) => (isSame(current, next) ? current : next));
  }, [editorRef]);

  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(refresh);
    };
    document.addEventListener("selectionchange", schedule);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("selectionchange", schedule);
    };
  }, [refresh]);

  return { format, refresh };
};
