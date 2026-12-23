import type { NoteEditor } from "./NoteEditor";
import { getBlock, getRange, keepSelection, placeCaret } from "./selection";

/** Правка ссылки под кареткой или новая ссылка для выделенного текста. */
export const openLinkForm = (editor: NoteEditor) => {
  const { root } = editor;
  editor.focus();
  const range = getRange(root);
  if (!range) return;
  const start = range.startContainer;
  const element = (start instanceof Element ? start : start.parentElement)?.closest("a") ?? null;
  const caretRect = range.getBoundingClientRect();
  // У каретки в пустой строке нет размеров, берём строку целиком.
  const textRect =
    caretRect.height > 0 ? caretRect : (getBlock(root, start) ?? root).getBoundingClientRect();
  editor.options.onPopover({
    kind: "link",
    element,
    url: element?.getAttribute("href") ?? "",
    isTextNeeded: !element && range.collapsed,
    rect: element?.getBoundingClientRect() ?? textRect,
    shouldFocus: true,
  });
};

export const applyLink = (
  editor: NoteEditor,
  element: HTMLAnchorElement | null,
  url: string,
  text: string,
) =>
  editor.run((range) => {
    if (element) {
      element.setAttribute("href", url);
    } else if (!range.collapsed) {
      document.execCommand("createLink", false, url);
    } else {
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.textContent = text.trim() || url.replace(/^mailto:/i, "");
      // Пробел после ссылки выводит из неё каретку: дальше пишется обычный текст.
      const space = document.createTextNode(" ");
      range.insertNode(space);
      range.insertNode(link);
      placeCaret(space, space.length);
    }
  });

export const removeLink = (editor: NoteEditor, element: HTMLAnchorElement) =>
  editor.run(() => {
    keepSelection(editor.root, () => element.replaceWith(...element.childNodes));
  });
