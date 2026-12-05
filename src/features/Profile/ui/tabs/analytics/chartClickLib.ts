import type { MouseHandlerDataParam } from "recharts";

/*
 * Индекс активной категории из состояния клика recharts: для столбцов и
 * области он приходит в activeTooltipIndex, причём как число или как строка.
 */
export const resolveChartIndex = (
  raw: MouseHandlerDataParam["activeTooltipIndex"],
): number | null => {
  if (typeof raw === "number") return raw;
  if (typeof raw === "string") {
    const parsed = Number(raw);
    return Number.isInteger(parsed) ? parsed : null;
  }
  return null;
};
