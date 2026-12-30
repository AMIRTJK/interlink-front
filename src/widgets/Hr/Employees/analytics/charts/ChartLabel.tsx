import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { TOOLTIP_Z_INDEX } from "../model";

interface IProps {
  text: string;
  /** С какой длины подпись может не поместиться и получает подсказку. */
  tooltipFrom?: number;
  className?: string;
}

/** Обрезаемая подпись графика; полный текст — в подсказке. */
export const ChartLabel = ({ text, tooltipFrom = 9, className }: IProps) => {
  const label = <span className={cn("block min-w-0 truncate", className)}>{text}</span>;
  if (text.length < tooltipFrom) return label;
  return (
    <Tooltip title={text} zIndex={TOOLTIP_Z_INDEX} mouseEnterDelay={0.3}>
      {label}
    </Tooltip>
  );
};
