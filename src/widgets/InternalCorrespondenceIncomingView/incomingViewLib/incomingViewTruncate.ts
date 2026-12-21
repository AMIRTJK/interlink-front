import { ATOMIC } from "./incomingViewBreakPoints";

export { wordBoundaryBefore, structuralBreakBefore } from "./incomingViewBreakPoints";

export const truncateToChars = (node: Node, budget: { left: number }) => {
  const children = Array.from(node.childNodes);
  for (const c of children) {
    if (budget.left <= 0) {
      node.removeChild(c);
      continue;
    }
    if (c.nodeType === Node.TEXT_NODE) {
      const len = c.textContent?.length ?? 0;
      if (len <= budget.left) budget.left -= len;
      else {
        c.textContent = (c.textContent || "").slice(0, budget.left);
        budget.left = 0;
      }
    } else {
      truncateToChars(c, budget);
    }
  }
};

export const dropChars = (node: Node, budget: { left: number }) => {
  const children = Array.from(node.childNodes);
  for (const c of children) {
    if (budget.left <= 0) return;
    if (c.nodeType === Node.TEXT_NODE) {
      const len = c.textContent?.length ?? 0;
      if (len <= budget.left) {
        budget.left -= len;
        (c as ChildNode).remove();
      } else {
        c.textContent = (c.textContent || "").slice(budget.left);
        budget.left = 0;
      }
    } else if (c.nodeType === Node.ELEMENT_NODE) {
      const el = c as Element;
      const textLen = (el.textContent || "").length;
      if (textLen === 0) {
        el.remove();
        continue;
      }
      if (
        textLen <= budget.left &&
        !el.querySelector("br,img,svg,video,canvas")
      ) {
        budget.left -= textLen;
        el.remove();
      } else {
        dropChars(el, budget);
        if (
          !(el.textContent || "").length &&
          !el.querySelector("br,img,svg,video,canvas")
        ) {
          el.remove();
        }
      }
    } else {
      (c as ChildNode).remove();
    }
  }
};

export const brAtCharBoundary = (root: HTMLElement, k: number): boolean => {
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    null
  );
  let acc = 0;
  let n: Node | null;
  while ((n = walker.nextNode())) {
    if (n.nodeType === Node.TEXT_NODE) {
      const len = n.textContent?.length ?? 0;
      if (acc + len > k) return false;
      acc += len;
    } else if ((n as Element).nodeName === "BR") {
      if (acc === k) return true;
    }
  }
  return false;
};

/**
 * Возвращает в голову `<br>`, стоявший ровно на границе разреза: сам
 * `truncateToChars` удаляет всё после исчерпания бюджета, включая этот `<br>`, а
 * `removeLeadingBr` убирает его же из начала хвоста. Без возврата перенос строки
 * исчезал из документа совсем — в редакторе куски склеиваются обратно при
 * каждой пагинации, и две строки навсегда становились одной. В конце блока
 * `<br>` невидим, поэтому высота головы не меняется.
 */
export const restoreBoundaryBr = (head: HTMLElement): void => {
  const walker = document.createTreeWalker(head, NodeFilter.SHOW_TEXT, null);
  let last: Node | null = null;
  let n: Node | null;
  while ((n = walker.nextNode())) last = n;
  if (!last || !last.parentNode) return;
  (last as ChildNode).after(document.createElement("br"));
};

export const removeLeadingBr = (root: HTMLElement): void => {
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    null
  );
  let n: Node | null;
  while ((n = walker.nextNode())) {
    if (n.nodeType === Node.TEXT_NODE) {
      if ((n.textContent || "").length) return;
      continue;
    }
    const el = n as Element;
    if (el.nodeName === "BR") {
      el.remove();
      return;
    }
    if (ATOMIC.has(el.nodeName)) return;
  }
};
