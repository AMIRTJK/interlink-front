import { PAGE_GAP } from "@entities/correspondence";
import { type IPreviewStamp } from "./model";

interface IExtractPreviewStampParams {
  source: HTMLDivElement;
  pageHeight: number;
  stampVisible: boolean;
  stampPos: { x: number; y: number };
  stampSize: { width: number; height: "auto" | number };
}

/**
 * Изолирует встроенный штамп ЭЦП из HTML (вырезая его из потока текста)
 * либо рассчитывает координаты плавающего плейсхолдера ЭЦП до подписания.
 */
export const extractPreviewStamp = ({
  source,
  pageHeight,
  stampVisible,
  stampPos,
  stampSize,
}: IExtractPreviewStampParams): IPreviewStamp | null => {
  const pageStride = pageHeight + PAGE_GAP;

  const stampNode = source.querySelector<HTMLElement>(
    "[data-signature-stamp='true']",
  );
  if (stampNode) {
    const left = parseFloat(stampNode.style.left) || 0;
    const top = parseFloat(stampNode.style.top) || 0;
    const width = stampNode.style.width || "377px";

    const pageIndex = Math.max(0, Math.floor(top / pageStride));
    const localY = top - pageIndex * pageStride;

    const detected: IPreviewStamp = {
      pageIndex,
      x: left,
      y: localY,
      width,
      html: stampNode.innerHTML,
    };
    stampNode.remove();
    return detected;
  }

  if (!stampVisible) return null;

  const pageIndex = Math.max(0, Math.floor(stampPos.y / pageStride));
  const localY = stampPos.y - pageIndex * pageStride;

  return {
    pageIndex,
    x: stampPos.x,
    y: localY,
    width:
      typeof stampSize.width === "number"
        ? `${stampSize.width}px`
        : stampSize.width,
  };
};
