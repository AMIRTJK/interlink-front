import type { CSSProperties } from "react";
import { THEME_EVENT_COLOR, THEME_EVENT_COLOR_CSS } from "@features/Calendar";

export type ViewMode = "day" | "week" | "month";
export type WeatherType = "sun" | "cloud" | "snow" | "sun-cloud" | "rain";

const EVENT_HEX_COLOR_RE = /^#[0-9a-f]{3,8}$/i;

// Форма события шлёт hex; у старых событий цвет записан названием.
const NAMED_EVENT_COLORS: Record<string, string> = {
  emerald: "#10b981",
  green: "#10b981",
  purple: "#a855f7",
  pink: "#ec4899",
  rose: "#f43f5e",
  red: "#f43f5e",
  blue: "#3b82f6",
  sky: "#0ea5e9",
  cyan: "#06b6d4",
  teal: "#14b8a6",
  amber: "#f59e0b",
  yellow: "#f59e0b",
  orange: "#f97316",
};

export const getEventColor = (color?: string): string => {
  const value = (color ?? "").trim().toLowerCase();
  // Событие без цвета или с «Цветом темы» следует выбранной теме.
  if (!value || value === THEME_EVENT_COLOR.toLowerCase()) return THEME_EVENT_COLOR_CSS;
  if (EVENT_HEX_COLOR_RE.test(value)) return value;
  const name = Object.keys(NAMED_EVENT_COLORS).find((key) => value.includes(key));
  return name ? NAMED_EVENT_COLORS[name] : THEME_EVENT_COLOR_CSS;
};

/** Цвет события для классов `cal-event` и `cal-event-line` (event.css). */
export const getEventColorStyle = (color?: string) =>
  ({ "--event-color": getEventColor(color) }) as CSSProperties;

/**
 * Что остаётся в документе под сеткой календаря: p-1 корня календаря (4px),
 * mb-4 обёртки страницы профиля (16px), pb-10 у <main> ProfileLayout (40px)
 * и py-4 его контейнера (16px).
 * Нужен, чтобы сетка дотягивалась до низа вьюпорта, не вызывая скролл страницы.
 */
export const CALENDAR_GRID_BOTTOM_RESERVE_PX = 76;

export const DAYS_IN_WEEK = 7;

/** Высота одного часа в сетке недели и дня, px. */
export const HOUR_HEIGHT_PX = 56;

/** Отступ над первым часом: иначе подпись «00:00» срезается краем прокрутки. */
export const TIME_GRID_TOP_PADDING_PX = 10;

/** Сколько пересекающихся событий стоит рядом, пока остальные не уходят в «+N». */
export const WEEK_MAX_LANES = 2;
export const DAY_MAX_LANES = 6;

/** Час, с которого открывается сетка, если сегодняшнего дня на экране нет. */
export const DEFAULT_SCROLL_HOUR = 8;
