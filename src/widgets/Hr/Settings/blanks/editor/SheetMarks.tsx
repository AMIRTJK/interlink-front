import type { CSSProperties } from "react";
import { findGaps, findGuides, type IGap, type IGuide, type TBlockRects } from "./geometry";

interface IProps {
  blockId: string;
  rects: TBlockRects;
}

const getGuideLabel = ({ edge }: IGuide) => (edge === "center" ? "Центр страницы" : "Край поля");

const formatGap = (millimeters: number) => `Зазор: ${millimeters.toFixed(1).replace(".", ",")} мм`;

/** Метка стоит снаружи блока и прижимается к краю листа, а не уходит за него. */
const getGapStyle = ({ side, x, y }: IGap): CSSProperties => ({
  left: `clamp(3.25rem, ${x}%, calc(100% - 3.25rem))`,
  top: side === "above" ? `max(1.75rem, ${y}%)` : `min(calc(100% - 1.75rem), ${y}%)`,
  transform: side === "above" ? "translate(-50%, calc(-100% - 6px))" : "translate(-50%, 6px)",
});

/** Направляющие и зазоры блока поверх листа; вёрстку и указатель не трогают. */
export const SheetMarks = ({ blockId, rects }: IProps) => {
  const rect = rects[blockId];
  if (!rect) return null;
  return (
    <div aria-hidden>
      {findGuides(rect).map((guide) => (
        <span
          key={`${guide.axis}-${guide.edge}`}
          className={`hr-sheet__guide hr-sheet__guide--${guide.axis}`}
          style={guide.axis === "x" ? { left: `${guide.at}%` } : { top: `${guide.at}%` }}
        >
          <span className={`hr-sheet__guide-label hr-sheet__guide-label--${guide.edge}`}>
            {getGuideLabel(guide)}
          </span>
        </span>
      ))}
      {findGaps(rects, blockId).map((gap) => (
        <span key={gap.side} className="hr-sheet__gap" style={getGapStyle(gap)}>
          {formatGap(gap.millimeters)}
        </span>
      ))}
    </div>
  );
};
