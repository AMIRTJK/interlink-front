import {
  cleanEditorArtifacts,
  htmlToPlainText,
  PAGE_BREAK_ATTR,
  syncEditorWhitespace,
  wrapBareTopLevelNodes,
} from "@entities/correspondence";
import { sanitizeHtml } from "@shared/lib";
import { EMPTY_HTML } from "../model";

/**
 * Текст в том виде, в каком его вернёт сам редактор: иначе только что открытый
 * документ сравнивался бы с сохранённым как изменённый.
 */
export const normalizeHtml = (html: string) => {
  const holder = document.createElement("div");
  holder.innerHTML = sanitizeHtml(html);
  // Очистка снимает этот признак, а без него курсор встаёт внутрь невидимого разрыва.
  holder.querySelectorAll(`[${PAGE_BREAK_ATTR}]`).forEach((node) => {
    node.setAttribute("contenteditable", "false");
  });
  wrapBareTopLevelNodes(holder);
  syncEditorWhitespace(holder);
  return cleanEditorArtifacts(holder.innerHTML) || EMPTY_HTML;
};

export const countText = (html: string) => {
  const text = htmlToPlainText(html);
  return {
    words: text.match(/[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu)?.length ?? 0,
    characters: text.replace(/\n/g, "").length,
  };
};
