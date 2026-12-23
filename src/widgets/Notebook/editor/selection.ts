import { ATTACHMENT_SELECTOR, BLOCK_SELECTOR } from "./model";

/** Точка в документе по номерам дочерних узлов: переживает клонирование разметки. */
interface IPoint {
  path: number[];
  offset: number;
}

export interface ISavedSelection {
  start: IPoint;
  end: IPoint;
}

export const getRange = (root: HTMLElement): Range | null => {
  const selection = document.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  return root.contains(range.startContainer) && root.contains(range.endContainer) ? range : null;
};

export const selectRange = (range: Range) => {
  const selection = document.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
};

export const placeCaret = (node: Node, offset: number) => {
  const range = document.createRange();
  range.setStart(node, offset);
  range.collapse(true);
  selectRange(range);
};

export const placeCaretAtEnd = (root: HTMLElement) => {
  const blocks = root.querySelectorAll<HTMLElement>(BLOCK_SELECTOR);
  const last = blocks[blocks.length - 1] ?? root;
  const isPlaceholder = last.childNodes.length === 1 && last.firstChild?.nodeName === "BR";
  placeCaret(last, isPlaceholder ? 0 : last.childNodes.length);
};

const getPoint = (root: HTMLElement, container: Node, offset: number): IPoint => {
  const path: number[] = [];
  for (let node = container; node !== root && node.parentNode; node = node.parentNode) {
    path.unshift(Array.prototype.indexOf.call(node.parentNode.childNodes, node));
  }
  return { path, offset };
};

const findPoint = (root: HTMLElement, { path, offset }: IPoint): [Node, number] => {
  let node: Node = root;
  for (const index of path) {
    const child = node.childNodes[index];
    if (!child) return [node, node.childNodes.length];
    node = child;
  }
  const length = node instanceof Text ? node.length : node.childNodes.length;
  return [node, Math.min(offset, length)];
};

export const saveSelection = (root: HTMLElement): ISavedSelection | null => {
  const range = getRange(root);
  return (
    range && {
      start: getPoint(root, range.startContainer, range.startOffset),
      end: getPoint(root, range.endContainer, range.endOffset),
    }
  );
};

export const restoreSelection = (root: HTMLElement, saved: ISavedSelection | null) => {
  if (!saved) {
    placeCaretAtEnd(root);
    return;
  }
  const range = document.createRange();
  range.setStart(...findPoint(root, saved.start));
  range.setEnd(...findPoint(root, saved.end));
  selectRange(range);
};

/** Блоки меняются местами с новыми, содержимое переезжает: `replaced` — кто на кого. */
export type TReplacements = Map<Node, Node>;

/** Выполняет перестройку блоков, не сбивая выделение. */
export const keepSelection = (
  root: HTMLElement,
  operation: (replaced: TReplacements) => void,
) => {
  const range = getRange(root);
  const points = range && {
    start: [range.startContainer, range.startOffset] as const,
    end: [range.endContainer, range.endOffset] as const,
  };
  const replaced: TReplacements = new Map();
  operation(replaced);
  if (!points) return;

  const locate = ([container, offset]: readonly [Node, number]): [Node, number] | null => {
    let node = container;
    for (let next = replaced.get(node); next; next = replaced.get(node)) node = next;
    if (!root.contains(node)) return null;
    const length = node instanceof Text ? node.length : node.childNodes.length;
    return [node, Math.min(offset, length)];
  };
  const start = locate(points.start);
  const end = locate(points.end);
  if (!start || !end) {
    placeCaretAtEnd(root);
    return;
  }
  const next = document.createRange();
  next.setStart(...start);
  next.setEnd(...end);
  selectRange(next);
};

export const getBlock = (root: HTMLElement, node: Node | null): HTMLElement | null => {
  const element = node instanceof Element ? node : (node?.parentElement ?? null);
  const block = element?.closest<HTMLElement>(BLOCK_SELECTOR) ?? null;
  return block && root.contains(block) && block !== root ? block : null;
};

const isEmptyBetween = (range: Range): boolean =>
  range.toString() === "" && !range.cloneContents().querySelector(ATTACHMENT_SELECTOR);

/** Каретка в самом начале блока: Backspace здесь меняет вид блока, а не текст. */
export const isAtStart = (block: HTMLElement, container: Node, offset: number): boolean => {
  const range = document.createRange();
  range.setStart(block, 0);
  range.setEnd(container, offset);
  return isEmptyBetween(range) && !range.cloneContents().querySelector("br");
};

export const isEmptyBlock = (block: HTMLElement): boolean =>
  block.textContent === "" &&
  !block.querySelector(ATTACHMENT_SELECTOR) &&
  block.querySelectorAll("br").length <= 1;

export const getSelectedBlocks = (root: HTMLElement, range: Range): HTMLElement[] => {
  const blocks = [...root.querySelectorAll<HTMLElement>(BLOCK_SELECTOR)].filter((block) =>
    range.intersectsNode(block),
  );
  const last = blocks.at(-1);
  // Выделение тройным щелчком кончается в начале следующего блока, он не выбран.
  const isLastTouchedOnly =
    blocks.length > 1 &&
    last?.contains(range.endContainer) &&
    isAtStart(last, range.endContainer, range.endOffset);
  return isLastTouchedOnly ? blocks.slice(0, -1) : blocks;
};
