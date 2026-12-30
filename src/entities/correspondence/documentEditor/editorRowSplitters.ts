import { AUTOSPLIT_ATTR } from "./constants";
import { nextSplitGroupId } from "./editorSplitGroup";
import { makeSpacer } from "./editorSpacer";

// `viewScale` — масштаб, с которым холст показан на экране: offsetTop его не
// видит, а getBoundingClientRect отдаёт уже увеличенные размеры.
export const createTableRowSplitter = (
  editor: HTMLElement,
  pageStride: number,
  viewScale = 1,
) => {
  // Таблицы — атомарные блоки: их нельзя резать по символам, как абзац.
  // Поэтому таблицу, не помещающуюся на лист, делим по СТРОКАМ: строки, что
  // не влезают до конца страницы, переезжают в таблицу-продолжение (со всеми
  // стилями исходной), между ними ставится распорка. Обе части помечаются
  // AUTOSPLIT_ATTR — при сохранении cleanEditorArtifacts склеит их в одну
  // таблицу. Без этого высокая таблица «перетекала» через границы листов.
  const splitTableByRows = (
    table: HTMLElement,
    usableBottom: number,
    page: number,
    pageStart: number,
  ): boolean => {
    const rows = Array.from(table.querySelectorAll("tr")).filter(
      (tr) => tr.closest("table") === table,
    ) as HTMLElement[];
    if (rows.length < 2) return false;

    // offsetTop у <tr> в разных движках считается относительно <table>, а не
    // редактора — полагаться на него нельзя. Меряем строки через rect и
    // приводим к системе координат редактора (как у table.offsetTop).
    const tableRectTop = table.getBoundingClientRect().top;
    const tableOffsetTop = table.offsetTop;
    const rowBottom = (tr: HTMLElement) => {
      const r = tr.getBoundingClientRect();
      return (r.bottom - tableRectTop) / viewScale + tableOffsetTop;
    };

    const splitIdx = rows.findIndex((tr) => rowBottom(tr) > usableBottom + 1);
    if (splitIdx === -1) return false;

    // Даже первая строка не влезает в остаток листа — переносим таблицу
    // целиком на следующую страницу (там доступна полная высота листа).
    if (splitIdx === 0) {
      if (table.offsetTop > pageStart + 2) {
        editor.insertBefore(
          makeSpacer((page + 1) * pageStride - table.offsetTop),
          table,
        );
        return true;
      }
      return false; // одна строка выше целого листа — делить нечем
    }

    const gid = table.getAttribute(AUTOSPLIT_ATTR) || nextSplitGroupId();
    table.setAttribute(AUTOSPLIT_ATTR, gid);

    const tail = document.createElement("table");
    Array.from(table.attributes).forEach((a) =>
      tail.setAttribute(a.name, a.value),
    );
    const tbody = document.createElement("tbody");
    tail.appendChild(tbody);
    for (const row of rows.slice(splitIdx)) tbody.appendChild(row);

    // Убираем опустевшие группы строк, чтобы они не копились при повторных
    // слияниях/разрезаниях на каждой пагинации.
    table.querySelectorAll("tbody, thead, tfoot").forEach((g) => {
      if (g.closest("table") === table && !g.querySelector("tr")) g.remove();
    });

    editor.insertBefore(tail, table.nextSibling);
    const blockBottom = table.offsetTop + table.offsetHeight;
    editor.insertBefore(makeSpacer((page + 1) * pageStride - blockBottom), tail);
    return true;
  };

  return splitTableByRows;
};

export const createListItemSplitter = (
  editor: HTMLElement,
  pageStride: number,
  viewScale = 1,
) => {
  // Списки (UL/OL) делим по пунктам <li>, как таблицы по строкам: пункты, не
  // влезшие до конца страницы, переезжают в список-продолжение с теми же
  // атрибутами. Обе части — в одной AUTOSPLIT-группе, при сохранении
  // склеиваются обратно в один список. Раньше высокий список резался
  // посимвольно через textContent и терял всю структуру пунктов.
  const splitListByItems = (
    list: HTMLElement,
    usableBottom: number,
    page: number,
    pageStart: number,
  ): boolean => {
    const items = Array.from(list.children).filter(
      (n): n is HTMLElement => n.tagName === "LI",
    );

    const moveWholeToNextPage = (): boolean => {
      if (list.offsetTop > pageStart + 2) {
        editor.insertBefore(
          makeSpacer((page + 1) * pageStride - list.offsetTop),
          list,
        );
        return true;
      }
      return false;
    };

    if (items.length < 2) return moveWholeToNextPage();

    // offsetTop у <li> считается относительно списка — меряем через rect и
    // приводим к системе координат редактора (как у list.offsetTop).
    const listRectTop = list.getBoundingClientRect().top;
    const listOffsetTop = list.offsetTop;
    const itemBottom = (li: HTMLElement) =>
      (li.getBoundingClientRect().bottom - listRectTop) / viewScale +
      listOffsetTop;

    const splitIdx = items.findIndex((li) => itemBottom(li) > usableBottom + 1);
    if (splitIdx === -1) return false;
    // Даже первый пункт не влезает в остаток листа — переносим целиком.
    if (splitIdx === 0) return moveWholeToNextPage();

    const gid = list.getAttribute(AUTOSPLIT_ATTR) || nextSplitGroupId();
    list.setAttribute(AUTOSPLIT_ATTR, gid);

    const tail = list.cloneNode(false) as HTMLElement;
    // Нумерация продолжения OL продолжает исходную, а не начинается с 1.
    if (list.tagName === "OL") {
      const startBase = parseInt(list.getAttribute("start") || "1", 10);
      tail.setAttribute("start", String(startBase + splitIdx));
    }
    for (const item of items.slice(splitIdx)) tail.appendChild(item);

    editor.insertBefore(tail, list.nextSibling);
    const blockBottom = list.offsetTop + list.offsetHeight;
    editor.insertBefore(makeSpacer((page + 1) * pageStride - blockBottom), tail);
    return true;
  };

  return splitListByItems;
};
