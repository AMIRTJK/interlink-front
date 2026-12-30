import {
  getCaretCharOffset,
  restoreCaretCharOffset,
} from "./editorCaret";

export interface ISelectionOffsets {
  start: number;
  end: number;
}

const charsBefore = (editor: HTMLElement, node: Node, offset: number): number => {
  const range = document.createRange();
  range.selectNodeContents(editor);
  range.setEnd(node, offset);
  return range.toString().length;
};

const rangeInside = (editor: HTMLElement): Range | null => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  return editor.contains(range.startContainer) && editor.contains(range.endContainer)
    ? range
    : null;
};

const selectRange = (range: Range) => {
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
};

/**
 * Границы выделенного фрагмента в символах. Постраничная разбивка переставляет
 * узлы, но не меняет текст, поэтому смещения её переживают. Для каретки — null:
 * её ведёт createCaretKeeper.
 */
export const readSelectionOffsets = (editor: HTMLElement): ISelectionOffsets | null => {
  const range = rangeInside(editor);
  if (!range || range.collapsed) return null;
  const start = charsBefore(editor, range.startContainer, range.startOffset);
  const end = charsBefore(editor, range.endContainer, range.endOffset);
  return end > start ? { start, end } : null;
};

export const restoreSelectionOffsets = (
  editor: HTMLElement,
  { start, end }: ISelectionOffsets,
) => {
  // Нетронутое выделение не переставляем: иначе теряется его направление.
  const current = readSelectionOffsets(editor);
  if (current && current.start === start && current.end === end) return;

  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let passed = 0;
  let hasStart = false;
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    const next = passed + text.length;
    if (!hasStart && start < next) {
      range.setStart(text, start - passed);
      hasStart = true;
    }
    if (hasStart && end <= next) {
      range.setEnd(text, end - passed);
      selectRange(range);
      return;
    }
    passed = next;
  }
};

/**
 * Запоминает выделение или каретку перед правкой, которая переносит узлы в
 * другого родителя, и возвращает функцию восстановления. Сначала пробует те же
 * узлы: по символам каретку в пустом абзаце не отличить от конца предыдущего.
 */
export const holdSelection = (editor: HTMLElement): (() => void) => {
  const range = rangeInside(editor);
  if (!range) return () => undefined;
  const { startContainer, startOffset, endContainer, endOffset } = range;
  const offsets = readSelectionOffsets(editor);
  const caret = getCaretCharOffset(editor);
  const clamp = (node: Node, offset: number) =>
    Math.min(
      offset,
      node.nodeType === Node.TEXT_NODE ? (node as Text).length : node.childNodes.length,
    );

  return () => {
    if (editor.contains(startContainer) && editor.contains(endContainer)) {
      const next = document.createRange();
      next.setStart(startContainer, clamp(startContainer, startOffset));
      next.setEnd(endContainer, clamp(endContainer, endOffset));
      selectRange(next);
    } else if (offsets) {
      restoreSelectionOffsets(editor, offsets);
    } else {
      restoreCaretCharOffset(editor, caret);
    }
  };
};
