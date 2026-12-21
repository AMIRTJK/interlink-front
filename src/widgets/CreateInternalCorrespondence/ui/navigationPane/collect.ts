import { AUTOSPLIT_ATTR } from "../../lib/constants";
import {
  HEADING_SELECTOR,
  SERVICE_SELECTOR,
  type HeadingEntry,
} from "./model";

// Заголовки документа по порядку. Разрезанный пагинатором заголовок даёт
// несколько DOM-узлов с одним AUTOSPLIT_ATTR — берём только первый кусок,
// иначе один заголовок задвоился бы в структуре.
export const collectHeadings = (editor: HTMLElement | null): HeadingEntry[] => {
  if (!editor) return [];
  const seenSplit = new Set<string>();
  const out: HeadingEntry[] = [];
  editor.querySelectorAll<HTMLElement>(HEADING_SELECTOR).forEach((el) => {
    if (el.closest(SERVICE_SELECTOR)) return;
    const split = el.getAttribute(AUTOSPLIT_ATTR);
    if (split) {
      if (seenSplit.has(split)) return;
      seenSplit.add(split);
    }
    const text = (el.textContent || "").replace(/\s+/g, " ").trim();
    if (!text) return;
    out.push({ el, level: Number(el.tagName.slice(1)) || 1, text });
  });
  return out;
};

// Совпадения поиска как Range'и по текстовым узлам редактора. Регистр не
// учитываем — как в Word по умолчанию.
export const collectMatches = (
  editor: HTMLElement | null,
  query: string,
): Range[] => {
  const needle = query.trim().toLowerCase();
  if (!editor || !needle) return [];
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement;
      if (!parent || parent.closest(SERVICE_SELECTOR))
        return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const ranges: Range[] = [];
  let node = walker.nextNode();
  while (node) {
    const text = node.textContent || "";
    const lower = text.toLowerCase();
    let from = 0;
    for (;;) {
      const at = lower.indexOf(needle, from);
      if (at === -1) break;
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, at + needle.length);
      ranges.push(range);
      from = at + needle.length;
    }
    node = walker.nextNode();
  }
  return ranges;
};
