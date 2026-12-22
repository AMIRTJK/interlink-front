import type { IMonthlyDatum } from "./lib";

// Общее оформление графиков аналитики профиля.

export const axisTick = { fontSize: 11, fill: "#9ca3af" } as const;
// Константа, а не литерал в JSX: иначе каждый рендер пересоздаёт style графика.
export const CLICKABLE_STYLE = { cursor: "pointer" } as const;

export type ICalendarPieDatum = IMonthlyDatum & {
	color: string;
};

export const CALENDAR_PIE_COLORS = [
	"#38bdf8",
	"#818cf8",
	"#34d399",
	"#fbbf24",
	"#f472b6",
	"#fb7185",
] as const;
