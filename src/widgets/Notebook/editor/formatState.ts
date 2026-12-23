import type { TBlockType, IFormatState, TInlineFormat } from "./model";
import { getListKind } from "./blocks";
import { getBlock, getRange } from "./selection";

const INLINE_FORMATS: readonly TInlineFormat[] = ["bold", "italic", "underline", "strikeThrough"];
const BLOCK_TYPES: Record<string, TBlockType> = {
  H1: "h1",
  H2: "h2",
  H3: "h3",
  BLOCKQUOTE: "blockquote",
};

export const isHeading = (block: HTMLElement | null): boolean =>
  block !== null && /^H[1-3]$/.test(block.nodeName);

/** Оформление в месте каретки; `null`, когда каретка не в редакторе. */
export const readFormat = (
  root: HTMLElement,
): Omit<IFormatState, "canUndo" | "canRedo"> | null => {
  const range = getRange(root);
  if (!range) return null;
  const block = getBlock(root, range.startContainer);
  const inline = { bold: false, italic: false, underline: false, strikeThrough: false };
  INLINE_FORMATS.forEach((format) => {
    inline[format] = document.queryCommandState(format);
  });
  // Заголовок жирный сам по себе, это не выбранное начертание.
  if (isHeading(block)) inline.bold = false;
  const element =
    range.startContainer instanceof Element
      ? range.startContainer
      : range.startContainer.parentElement;
  return {
    block: BLOCK_TYPES[block?.nodeName ?? ""] ?? "p",
    list: getListKind(block),
    inline,
    isLink: Boolean(element?.closest("a")),
  };
};

export const isSameFormat = (first: IFormatState, second: IFormatState): boolean =>
  first.block === second.block &&
  first.list === second.list &&
  first.isLink === second.isLink &&
  first.canUndo === second.canUndo &&
  first.canRedo === second.canRedo &&
  INLINE_FORMATS.every((format) => first.inline[format] === second.inline[format]);
