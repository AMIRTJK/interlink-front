import { useEffect, useState, type RefObject } from "react";
import type { IBlank } from "../../Settings/blanks/model";
import { PAGE_HEIGHT } from "../model";

interface ISpace {
  headerBottom: number;
  footerTop: number;
}

const NO_BLANK: ISpace = { headerBottom: 0, footerTop: PAGE_HEIGHT };
/** Просвет между бланком и текстом. */
const TEXT_GAP = 16;

const measure = (blocks: HTMLElement[]) =>
  blocks.reduce<ISpace>((space, block) => {
    const top = block.offsetTop;
    const bottom = top + block.offsetHeight;
    if (block.classList.contains("hr-sheet__block--placed")) {
      // Подложка во весь лист: текст идёт поверх неё.
      if (bottom - top > PAGE_HEIGHT / 2) return space;
      if ((top + bottom) / 2 > PAGE_HEIGHT / 2) {
        return { ...space, footerTop: Math.min(space.footerTop, top) };
      }
    }
    return { ...space, headerBottom: Math.max(space.headerBottom, bottom) };
  }, NO_BLANK);

/** Сколько места бланк занимает на первом листе сверху и снизу от полосы набора. */
export const useBlankSpace = (
  blankRef: RefObject<HTMLDivElement | null>,
  blank: IBlank | null,
  margin: number,
) => {
  const [measured, setMeasured] = useState(NO_BLANK);

  useEffect(() => {
    const blocks = [
      ...(blankRef.current?.querySelectorAll<HTMLElement>(".hr-sheet__block") ?? []),
    ];
    if (!blank || blocks.length === 0) return;
    // Высота меняется и позже: загрузилась картинка или пришли реквизиты.
    const observer = new ResizeObserver(() => {
      const next = measure(blocks);
      setMeasured((current) =>
        current.headerBottom === next.headerBottom && current.footerTop === next.footerTop
          ? current
          : next,
      );
    });
    blocks.forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, [blankRef, blank]);

  const { headerBottom, footerTop } = blank?.blocks.length ? measured : NO_BLANK;
  return {
    offset: headerBottom > 0 ? Math.max(0, headerBottom + TEXT_GAP - margin) : 0,
    reserve:
      footerTop < PAGE_HEIGHT ? Math.max(0, PAGE_HEIGHT - margin - footerTop + TEXT_GAP) : 0,
  };
};
