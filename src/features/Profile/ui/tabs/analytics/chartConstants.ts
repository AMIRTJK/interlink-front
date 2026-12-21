// Общее оформление графиков аналитики профиля.

export const axisTick = { fontSize: 11, fill: "#9ca3af" } as const;
// Константа, а не литерал в JSX: иначе каждый рендер пересоздаёт style графика.
export const CLICKABLE_STYLE = { cursor: "pointer" } as const;
