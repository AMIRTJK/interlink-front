import type { Dayjs } from "dayjs";
import "dayjs/locale/ru";
import type { Task } from "@features/tasks";
import type { IDayWeatherInfo } from "./lib/useWeather";
import { DAYS_IN_WEEK } from "./model";

/** «28.64» → { whole: "28", fraction: ".6" }: крупная целая часть и мелкая дробная, как в погодных виджетах. */
export const splitTemperature = (value: number): { whole: string; fraction: string } => {
  const rounded = Math.round(value * 10) / 10;
  const whole = Math.trunc(rounded);
  const tenth = Math.abs(Math.round((rounded - whole) * 10));
  const sign = rounded < 0 && whole === 0 ? "-" : "";
  return { whole: `${sign}${whole}`, fraction: tenth ? `.${tenth}` : "" };
};

export const formatDegrees = (value: number): string => `${Math.round(value)}°`;

const getWeatherValue = (weather: IDayWeatherInfo): number => weather.max ?? parseFloat(weather.temp);

/** «≈28.6°»: знак приближения — у погоды прошлого года, прогноза на такую дату нет. */
export const formatCompactTemperature = (weather: IDayWeatherInfo): string => {
  const { whole, fraction } = splitTemperature(getWeatherValue(weather));
  return `${weather.isEstimate ? "≈" : ""}${whole}${fraction}°`;
};

/** Короткое название дня недели для шапки месяца: «Пн», «Вс». */
export const getWeekdayLabel = (day: Dayjs): string => {
  const label = day.locale("ru").format("dd");
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export const isWeekendDay = (day: Dayjs): boolean => day.day() === 0 || day.day() === 6;

/** Полные недели (с понедельника), в которые попадает месяц; лишние недели сетки отбрасываются. */
export const getMonthGridDays = (gridDays: Dayjs[], month: Dayjs): Dayjs[] => {
  const weekCount = Math.ceil((month.startOf("month").diff(gridDays[0], "day") + month.daysInMonth()) / DAYS_IN_WEEK);
  return gridDays.slice(0, weekCount * DAYS_IN_WEEK);
};

/** События по датам, внутри дня — по времени начала. */
export const groupTasksByDate = (tasks: Task[]): Record<string, Task[]> => {
  const map: Record<string, Task[]> = {};
  tasks.forEach((task) => {
    (map[task.date] ??= []).push(task);
  });
  Object.values(map).forEach((list) => list.sort((a, b) => (a.time || "").localeCompare(b.time || "")));
  return map;
};

export const formatEventTime = (task: Task): string =>
  task.endTime ? `${task.time} – ${task.endTime}` : task.time;

/** «1 событие», «3 события», «5 событий». */
export const formatEventsCount = (count: number): string => {
  const tens = count % 100;
  const units = count % 10;
  if (units === 1 && tens !== 11) return `${count} событие`;
  if (units >= 2 && units <= 4 && (tens < 12 || tens > 14)) return `${count} события`;
  return `${count} событий`;
};
