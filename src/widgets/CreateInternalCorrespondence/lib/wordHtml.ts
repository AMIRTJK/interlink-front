import { sanitizeHtml } from "@shared/lib";
import { isKeptAttribute, listStyleTypeFromAttr } from "./listMarkup";
import { sanitizeStyle } from "./wordStyle";

const BLOCK_TAGS = new Set([
  "p",
  "div",
  "table",
  "thead",
  "tbody",
  "tr",
  "td",
  "th",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "section",
  "hr",
  "br",
]);

const isBlockNode = (n: Node | null): boolean =>
  !!n &&
  n.nodeType === Node.ELEMENT_NODE &&
  BLOCK_TAGS.has((n as Element).tagName.toLowerCase());


/**
 * Приводит HTML из буфера обмена Word / результата конвертации .docx к виду,
 * который корректно ложится на А4-холст редактора:
 *  - убирает служебные теги/комментарии/неймспейсы Office (o:p, w:*, <style> …);
 *  - чистит атрибуты, оставляя из style только свойства оформления текста;
 *  - переводит размеры из pt в px (96 DPI), чтобы шрифты совпали с Word;
 *  - схлопывает «технические» пробелы и переводы строк форматирования Word
 *    (холст редактора форсирует white-space: pre-wrap, иначе они стали бы
 *    видимыми лишними пробелами и переносами).
 */
export function sanitizeWordHtml(html: string): string {
  // Разбор идёт в неактивном документе: в живом <img onerror> сработал бы
  // прямо во время чистки, до того как мы успеем что-то удалить.
  const root = document.implementation.createHTMLDocument("").createElement("div");
  root.innerHTML = html;

  // 1. Условные комментарии Word (<!--[if gte mso 9]>…) и обычные комментарии.
  const commentWalker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_COMMENT,
  );
  const comments: Comment[] = [];
  while (commentWalker.nextNode())
    comments.push(commentWalker.currentNode as Comment);
  comments.forEach((c) => c.remove());

  // 2. Полностью вырезаем служебные теги вместе с содержимым.
  root
    .querySelectorAll("style, meta, link, title, script, xml")
    .forEach((n) => n.remove());

  // 3. Разворачиваем неймспейс-теги Office (o:p, w:sdt, v:shape …), сохраняя текст.
  root.querySelectorAll<HTMLElement>("*").forEach((el) => {
    if (el.tagName.includes(":")) {
      el.replaceWith(...Array.from(el.childNodes));
    }
  });

  // 3.5. Word/mammoth часто кладёт ВСЕ строки таблицы в <thead> с ячейками
  // <th> — браузер по умолчанию рисует их жирными и по центру, из-за чего
  // обычные строки выглядят как заголовки. Приводим к <tbody>/<td>; настоящие
  // заголовки остаются жирными за счёт <strong>, который mammoth уже проставил.
  root.querySelectorAll("th").forEach((th) => {
    const td = document.createElement("td");
    Array.from(th.attributes).forEach((a) => td.setAttribute(a.name, a.value));
    while (th.firstChild) td.appendChild(th.firstChild);
    th.replaceWith(td);
  });
  root.querySelectorAll("thead").forEach((thead) => {
    const tbody = document.createElement("tbody");
    while (thead.firstChild) tbody.appendChild(thead.firstChild);
    thead.replaceWith(tbody);
  });

  // 4. Чистим атрибуты у всех оставшихся элементов.
  root.querySelectorAll<HTMLElement>("*").forEach((el) => {
    // Маркеры разрыва страницы редактора (data-page-break) оставляем нетронутыми —
    // их вставляет импорт Word, и их служебные атрибуты/стиль удалять нельзя.
    if (el.hasAttribute("data-page-break")) return;

    // Устаревший атрибут align=... переносим в text-align (Word/буфер обмена
    // нередко выравнивает абзацы и ячейки именно так).
    const alignAttr = el.getAttribute("align");
    if (alignAttr && !/text-align/i.test(el.getAttribute("style") || "")) {
      el.style.textAlign = alignAttr;
    }

    // Вид маркера из атрибута type=... переносим в inline-стиль (см.
    // listStyleTypeFromAttr) — иначе его перебьют правила документа.
    const listStyle = listStyleTypeFromAttr(el.tagName, el.getAttribute("type"));
    if (listStyle && !/list-style-type/i.test(el.getAttribute("style") || "")) {
      el.style.listStyleType = listStyle;
    }

    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name === "style") {
        const cleaned = sanitizeStyle(attr.value);
        if (cleaned) el.setAttribute("style", cleaned);
        else el.removeAttribute("style");
      } else if (!isKeptAttribute(el.tagName, name)) {
        el.removeAttribute(name);
      }
    });
  });

  // 5. Нормализуем пробелы: технические переводы строк/табы форматирования
  // исходного HTML схлопываем в один пробел, а вот ПОДРЯД ИДУЩИЕ ПРОБЕЛЫ внутри
  // текста НЕ трогаем — Word их сохраняет, и холст (white-space: pre-wrap) тоже.
  // Раньше здесь стоял `.replace(/ {2,}/g, " ")`, из-за чего вставленный из Word
  // текст с несколькими пробелами их терял. Чисто пробельные узлы на границах
  // блоков (отступы между тегами из буфера) по-прежнему удаляем.
  const textWalker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (textWalker.nextNode())
    textNodes.push(textWalker.currentNode as Text);
  textNodes.forEach((t) => {
    const raw = t.textContent || "";
    let v = raw.replace(/[\t\r\n]+/g, " ");
    if (!t.previousSibling || isBlockNode(t.previousSibling))
      v = v.replace(/^ +/, "");
    if (!t.nextSibling || isBlockNode(t.nextSibling)) v = v.replace(/ +$/, "");
    if (v === "") t.remove();
    else if (v !== raw) t.textContent = v;
  });

  return sanitizeHtml(root.innerHTML);
}
