import { changeTag, createEmptyParagraph, getListKind, liftItem } from "./blocks";
import {
  getBlock,
  isAtStart,
  isEmptyBlock,
  keepSelection,
  placeCaret,
} from "./selection";

const isBreak = (node: Node | null | undefined): boolean => node?.nodeName === "BR";

const getTail = (block: HTMLElement, range: Range): DocumentFragment => {
  const tail = document.createRange();
  tail.setStart(range.endContainer, range.endOffset);
  tail.setEnd(block, block.childNodes.length);
  return tail.cloneContents();
};

const isBlankTail = (tail: DocumentFragment): boolean =>
  tail.textContent === "" && !tail.querySelector("img, span");

/** Перенос строки внутри блока. Последнему <br> нужен напарник, иначе строки не видно. */
export const insertBreak = (block: HTMLElement, range: Range) => {
  range.deleteContents();
  const tail = getTail(block, range);
  const lineBreak = document.createElement("br");
  range.insertNode(lineBreak);
  if (isBlankTail(tail) && !tail.querySelector("br")) lineBreak.after(document.createElement("br"));
  const parent = lineBreak.parentNode;
  if (parent) {
    placeCaret(parent, Array.prototype.indexOf.call(parent.childNodes, lineBreak) + 1);
  }
};

/** Enter на пустой последней строке выноски выводит из неё в новый абзац. */
const leaveQuote = (quote: HTMLElement, range: Range): boolean => {
  if (isEmptyBlock(quote)) {
    keepSelection(quote.parentElement ?? quote, (replaced) => changeTag(quote, "p", replaced));
    return true;
  }
  const isOnEmptyLine =
    isBlankTail(getTail(quote, range)) &&
    isBreak(quote.lastChild) &&
    isBreak(quote.lastChild?.previousSibling);
  if (!isOnEmptyLine) return false;
  quote.lastChild?.remove();
  quote.lastChild?.remove();
  const paragraph = createEmptyParagraph();
  quote.after(paragraph);
  placeCaret(paragraph, 0);
  return true;
};

/** Enter там, где встроенное поведение не подходит. `true` — обработано. */
export const handleEnter = (root: HTMLElement, range: Range): boolean => {
  const block = getBlock(root, range.startContainer);
  if (!block) return false;
  if (block.nodeName === "BLOCKQUOTE" && block.contains(range.endContainer)) {
    if (!range.collapsed || !leaveQuote(block, range)) insertBreak(block, range);
    return true;
  }
  if (block.nodeName === "LI" && range.collapsed && isEmptyBlock(block)) {
    keepSelection(root, (replaced) => liftItem(block, replaced));
    return true;
  }
  return false;
};

/** Backspace в начале блока сначала снимает его вид: пункт или выноска станут абзацем. */
export const handleBackspace = (root: HTMLElement, range: Range): boolean => {
  const block = getBlock(root, range.startContainer);
  if (!block || !range.collapsed || block.nodeName === "P") return false;
  if (!isAtStart(block, range.startContainer, range.startOffset)) return false;
  keepSelection(root, (replaced) => {
    if (block.nodeName === "LI") liftItem(block, replaced);
    else changeTag(block, "p", replaced);
  });
  return true;
};

/** Браузер копирует отметку на новый пункт, а он ещё не выполнен. */
export const uncheckNewItem = (root: HTMLElement, range: Range) => {
  const item = getBlock(root, range.startContainer);
  if (!item || getListKind(item) !== "check") return;
  const previous = item.previousElementSibling;
  const isSplitAtStart =
    previous instanceof HTMLElement && isEmptyBlock(previous) && !isEmptyBlock(item);
  (isSplitAtStart ? previous : item).dataset.checked = "false";
};
