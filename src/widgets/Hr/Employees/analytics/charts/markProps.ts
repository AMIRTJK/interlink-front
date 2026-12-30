import type { IChartPoint, TUnit } from "../model";
import { formatFull, formatShare } from "../lib/format";

/** «Название — значение · %»: общий текст подвала и подписи для диктора. */
export const describeValue = (
  point: IChartPoint,
  total: number,
  unit: TUnit,
  hasShare: boolean,
): string => {
  const value = formatFull(point.value, unit);
  return hasShare ? `${value} · ${formatShare(point.value, total)}` : value;
};

/** Наведение, фокус и касание одинаково «выбирают» элемент графика. */
export const getMarkProps = (
  point: IChartPoint,
  description: string,
  onActive: (point: IChartPoint | null) => void,
) => ({
  type: "button" as const,
  "aria-label": `${point.label} — ${description}`,
  onMouseEnter: () => onActive(point),
  onMouseLeave: () => onActive(null),
  onFocus: () => onActive(point),
  onBlur: () => onActive(null),
});
