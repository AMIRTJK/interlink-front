import {
  closestLiOf,
  collectParagraphTargets,
  CONTEXTUAL_SPACING_ATTR,
  holdSelection,
  isPageBreakNode,
  isSpacerNode,
  mergePageFragments,
  setBlockLevel,
} from "@entities/correspondence";
import { EMPTY_HTML, INDENT_MAX_CM, INDENT_STEP_CM, type TBlockStyle } from "../model";

const PX_PER_CM = 96 / 2.54;

export const getRange = (editor: HTMLElement) => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  return editor.contains(range.commonAncestorContainer) ? range : null;
};

export const isInList = (editor: HTMLElement) => {
  const range = getRange(editor);
  return range !== null && closestLiOf(editor, range.startContainer) !== null;
};

/** Таблицу ядро не считает абзацем: ячейки оформляет сам браузер. */
export const isInTable = (editor: HTMLElement) => {
  const node = getRange(editor)?.startContainer;
  const element = node instanceof HTMLElement ? node : node?.parentElement;
  return Boolean(element?.closest("td,th"));
};

/** Правит абзацы выделения целиком: куски, разрезанные по листам, сначала собирает. */
export const editBlocks = (editor: HTMLElement, change: (block: HTMLElement) => void) => {
  const restoreMerged = holdSelection(editor);
  if (mergePageFragments(editor)) restoreMerged();
  const restore = holdSelection(editor);
  collectParagraphTargets(editor, getRange(editor)).forEach(change);
  restore();
};

export const applyBlockStyle = (block: HTMLElement, style: TBlockStyle) => {
  const next = setBlockLevel(block, style);
  if (style === "body") return;
  // Свой кегль у слов внутри оставил бы заголовок размером с обычный текст.
  next.querySelectorAll<HTMLElement>('[style*="font-size"]').forEach((node) => {
    node.style.removeProperty("font-size");
  });
};

export const shiftIndent = (block: HTMLElement, direction: 1 | -1) => {
  const current = (parseFloat(getComputedStyle(block).marginLeft) || 0) / PX_PER_CM;
  const next = Math.min(INDENT_MAX_CM, Math.max(0, current + direction * INDENT_STEP_CM));
  // Остаток меньше миллиметра — погрешность пересчёта, а не отступ.
  block.style.marginLeft = next < 0.1 ? "" : `${Math.round(next * 100) / 100}cm`;
};

const isWordSelection = (editor: HTMLElement) => {
  const range = getRange(editor);
  if (!range || range.collapsed) return false;
  const [block, other] = collectParagraphTargets(editor, range);
  return (
    block !== undefined &&
    other === undefined &&
    range.toString().trim() !== (block.textContent ?? "").trim()
  );
};

/** Выделены слова — чистим только их, иначе и оформление самих абзацев. */
export const clearFormatting = (editor: HTMLElement) => {
  const isWordsOnly = isWordSelection(editor);
  document.execCommand("removeFormat");
  if (isWordsOnly) return;
  editBlocks(editor, (block) => {
    block.removeAttribute("style");
    block.removeAttribute(CONTEXTUAL_SPACING_ATTR);
    setBlockLevel(block, "body");
  });
};

/** Линия последней строкой не оставила бы места для набора: добавляем под ней абзац. */
export const insertLine = (editor: HTMLElement) => {
  document.execCommand("insertHorizontalRule");
  const last = [...editor.children].findLast(
    (node) => !isSpacerNode(node) && !isPageBreakNode(node),
  );
  if (last?.tagName !== "HR") return;
  last.insertAdjacentHTML("afterend", EMPTY_HTML);
  if (last.nextSibling) window.getSelection()?.collapse(last.nextSibling, 0);
};
