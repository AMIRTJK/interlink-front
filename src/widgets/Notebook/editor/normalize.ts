import { ATTACHMENT_SELECTOR, LIST_SELECTOR } from "./model";
import { changeTag, createEmptyParagraph } from "./blocks";
import { getRange, keepSelection, placeCaret, type TReplacements } from "./selection";

const ROOT_TAGS = new Set(["P", "H1", "H2", "H3", "BLOCKQUOTE", "UL", "OL"]);
const BLOCK_IN_BLOCK =
  "li > p, li > div, li > ul, li > ol, li > h1, li > h2, li > h3, li > blockquote, blockquote > p, blockquote > div, p > p, p > div, p > ul, p > ol";
const STRAY_IN_LIST = "ul > :not(li), ol > :not(li)";
/** Стили браузер дописывает сам, склеивая блоки разного вида; редактору они не нужны. */
const STYLED = `font, span:not(${ATTACHMENT_SELECTOR}), [style]`;

const unwrap = (element: Element) => {
  element.replaceWith(...element.childNodes);
};

const dropStyles = (root: HTMLElement) => {
  root.querySelectorAll<HTMLElement>(STYLED).forEach((element) => {
    element.removeAttribute("style");
    const isWrapper = element.nodeName === "SPAN" || element.nodeName === "FONT";
    if (isWrapper && !element.matches(ATTACHMENT_SELECTOR)) unwrap(element);
  });
};

const flattenBlocks = (root: HTMLElement) => {
  for (let inner = root.querySelector(BLOCK_IN_BLOCK); inner; inner = root.querySelector(BLOCK_IN_BLOCK)) {
    const owner = inner.parentElement;
    if (inner.matches(LIST_SELECTOR) && owner?.nodeName === "LI") {
      // Списки одноуровневые: вложенные пункты встают следом за своим.
      owner.after(...inner.children);
      inner.remove();
      if (!owner.hasChildNodes()) owner.remove();
    } else if (inner.matches(LIST_SELECTOR)) {
      owner?.after(inner);
    } else {
      if (inner.previousSibling) inner.before(document.createElement("br"));
      unwrap(inner);
    }
  }
};

const wrapRootNodes = (root: HTMLElement, replaced: TReplacements) => {
  let paragraph: HTMLElement | null = null;
  for (const node of [...root.childNodes]) {
    if (node instanceof HTMLElement && ROOT_TAGS.has(node.nodeName)) {
      paragraph = null;
    } else if (node instanceof HTMLElement && /^(?:DIV|H[4-6])$/.test(node.nodeName)) {
      paragraph = null;
      if (node.querySelector("p, div, ul, ol, blockquote")) unwrap(node);
      else changeTag(node, node.nodeName === "DIV" ? "p" : "h3", replaced);
    } else {
      if (!paragraph) {
        paragraph = document.createElement("p");
        node.before(paragraph);
      }
      paragraph.append(node);
    }
  }
};

const fixChecklists = (root: HTMLElement) => {
  root.querySelectorAll<HTMLElement>("li").forEach((item) => {
    if (item.parentElement?.dataset.checklist !== "true") delete item.dataset.checked;
    else item.dataset.checked ??= "false";
  });
};

/**
 * Возвращает разметку к виду, на который рассчитан редактор: в корне только
 * абзацы, заголовки, выноски и одноуровневые списки. Обычно менять нечего, и
 * тогда DOM и каретка остаются нетронутыми.
 */
export const normalizeEditor = (root: HTMLElement) => {
  const hasStray = [...root.childNodes].some((node) => !ROOT_TAGS.has(node.nodeName));
  const isBroken =
    hasStray ||
    root.querySelector(`${BLOCK_IN_BLOCK}, ${STRAY_IN_LIST}, ${STYLED}`) !== null;

  if (isBroken) {
    keepSelection(root, (replaced) => {
      dropStyles(root);
      wrapRootNodes(root, replaced);
      flattenBlocks(root);
      root
        .querySelectorAll<HTMLElement>(STRAY_IN_LIST)
        .forEach((element) => changeTag(element, "li", replaced));
      // Развёрнутый <div> мог оставить в корне голый текст.
      wrapRootNodes(root, replaced);
    });
  }
  fixChecklists(root);

  if (!root.hasChildNodes()) {
    const paragraph = createEmptyParagraph();
    root.append(paragraph);
    if (getRange(root)) placeCaret(paragraph, 0);
  }
};
