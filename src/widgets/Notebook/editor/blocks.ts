import type { TBlockType, TListKind } from "./model";
import type { TReplacements } from "./selection";

export const createEmptyParagraph = (): HTMLElement => {
  const paragraph = document.createElement("p");
  paragraph.append(document.createElement("br"));
  return paragraph;
};

export const changeTag = (
  element: HTMLElement,
  tag: string,
  replaced: TReplacements,
): HTMLElement => {
  const next = document.createElement(tag);
  next.append(...element.childNodes);
  if (!next.hasChildNodes()) next.append(document.createElement("br"));
  element.replaceWith(next);
  replaced.set(element, next);
  return next;
};

export const getListKind = (block: HTMLElement | null): TListKind | null => {
  const list = block?.nodeName === "LI" ? block.parentElement : null;
  if (!list) return null;
  if (list.nodeName === "OL") return "number";
  return list.dataset.checklist === "true" ? "check" : "bullet";
};

/** Выносит пункт из списка в абзац, а сам список при необходимости делит надвое. */
export const liftItem = (item: HTMLElement, replaced: TReplacements): HTMLElement => {
  const list = item.parentElement;
  if (!list || item.nodeName !== "LI") return item;

  const paragraph = document.createElement("p");
  paragraph.append(...item.childNodes);
  if (!paragraph.hasChildNodes()) paragraph.append(document.createElement("br"));

  const rest: Element[] = [];
  for (let next = item.nextElementSibling; next; next = next.nextElementSibling) rest.push(next);
  if (rest.length > 0) {
    const tail = list.cloneNode(false) as HTMLElement;
    tail.append(...rest);
    list.after(tail);
  }
  list.after(paragraph);
  item.remove();
  if (!list.hasChildNodes()) list.remove();
  replaced.set(item, paragraph);
  return paragraph;
};

export const setBlockType = (
  blocks: readonly HTMLElement[],
  type: TBlockType,
  replaced: TReplacements,
) => {
  for (const block of blocks) {
    const lifted = liftItem(block, replaced);
    if (lifted.nodeName !== type.toUpperCase()) changeTag(lifted, type, replaced);
  }
};

const createList = (kind: TListKind): HTMLElement => {
  const list = document.createElement(kind === "number" ? "ol" : "ul");
  if (kind === "check") list.dataset.checklist = "true";
  return list;
};

const getKindOfList = (element: Element | null): TListKind | null => {
  if (!(element instanceof HTMLElement)) return null;
  if (element.nodeName === "OL") return "number";
  if (element.nodeName !== "UL") return null;
  return element.dataset.checklist === "true" ? "check" : "bullet";
};

export const toggleList = (
  blocks: readonly HTMLElement[],
  kind: TListKind,
  replaced: TReplacements,
) => {
  const isAlreadyList = blocks.every((block) => getListKind(block) === kind);
  const paragraphs = blocks.map((block) => liftItem(block, replaced));
  const first = paragraphs[0];
  if (isAlreadyList || !first) return;

  const list = createList(kind);
  first.before(list);
  for (const paragraph of paragraphs) {
    const item = document.createElement("li");
    if (kind === "check") item.dataset.checked = "false";
    item.append(...paragraph.childNodes);
    list.append(item);
    paragraph.remove();
    replaced.set(paragraph, item);
  }

  const { previousElementSibling: previous, nextElementSibling: next } = list;
  if (next && getKindOfList(next) === kind) {
    list.append(...next.childNodes);
    next.remove();
  }
  if (previous && getKindOfList(previous) === kind) {
    previous.append(...list.childNodes);
    list.remove();
  }
};

export const toggleChecked = (item: HTMLElement): boolean => {
  const isChecked = item.dataset.checked !== "true";
  item.dataset.checked = String(isChecked);
  return isChecked;
};
