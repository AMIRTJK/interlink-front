import { STAMP_ATTR } from "../dsStamp";

import { PAGE_BREAK_ATTR, SPACER_ATTR } from "./constants";
import { wrapBareTopLevelNodes } from "./editorCaret";

interface IPagesGeometry {
  pageWidth: number;
  pagePadV: number;
  pageStride: number;
  marginLeft: number;
  marginRight: number;
  isReadOnly?: boolean;
}

/** HTML каждого листа с блоками на тех же местах, что и на холсте. */
export const collectEditorPages = (
  editor: HTMLElement,
  { pageWidth, pagePadV, pageStride, marginLeft, marginRight, isReadOnly }: IPagesGeometry,
): string[] => {
  // «Голый» текст верхнего уровня заворачиваем в блок, иначе он не попадёт ни
  // на одну страницу (перебираем только element-детей) и пропадёт из
  // предпросмотра/печати — как было с одиночной цифрой, набранной в редактор.
  // Эскизы области навигации просят readOnly: они пересобираются прямо во
  // время набора, а обёртка двигает узлы и может утащить за собой каретку.
  // Такой «голый» текст — редкое переходное состояние, в эскиз он не попадёт.
  if (!isReadOnly) wrapBareTopLevelNodes(editor);
  const contentWidth = pageWidth - marginLeft - marginRight;
  const buckets: string[][] = [];
  Array.from(editor.children).forEach((child) => {
    const el = child as HTMLElement;
    if (
      el.hasAttribute(SPACER_ATTR) ||
      el.hasAttribute(PAGE_BREAK_ATTR) ||
      el.hasAttribute(STAMP_ATTR) ||
      getComputedStyle(el).position === "absolute"
    )
      return;
    const top = el.offsetTop;
    const page = Math.max(0, Math.floor(top / pageStride));
    // y внутри листа = поле сверху + смещение от начала страницы
    const localTop = pagePadV + (top - page * pageStride);
    // вертикальные внешние отступы обнуляем — позицию задаёт top
    const clone = el.cloneNode(true) as HTMLElement;
    clone.style.marginTop = "0";
    clone.style.marginBottom = "0";
    (buckets[page] ||= []).push(
      `<div style="position:absolute;left:${marginLeft}px;top:${localTop}px;width:${contentWidth}px;box-sizing:border-box;">${clone.outerHTML}</div>`,
    );
  });
  const pages: string[] = [];
  for (let i = 0; i < buckets.length; i++)
    pages.push((buckets[i] || []).join(""));
  return pages.length ? pages : [""];
};
