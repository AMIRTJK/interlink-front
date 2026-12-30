export const CALENDAR_DAY_KINDS = ["holiday", "day_off", "workday", "short"] as const;
export type TCalendarDayKind = (typeof CALENDAR_DAY_KINDS)[number];
export type TDayState = "work" | "weekend" | TCalendarDayKind;

export interface ICalendarDay {
  day: string;
  kind: TCalendarDayKind;
  title: string;
  hours: number | null;
}

export interface IWorkCalendar {
  /** Дни недели от 1 (понедельник) до 7 (воскресенье). */
  weekendDays: readonly number[];
  workdayHours: number;
  days: ReadonlyMap<string, ICalendarDay>;
}

export const CALENDAR_KIND_META: Record<TCalendarDayKind, { label: string; hint: string }> = {
  holiday: { label: "Праздничный день", hint: "Нерабочий праздничный день" },
  day_off: { label: "Дополнительный выходной", hint: "Перенесённый или объявленный выходной" },
  workday: { label: "Рабочий день", hint: "Рабочий день, выпавший на выходной (перенос)" },
  short: { label: "Сокращённый день", hint: "Предпраздничный день с меньшим числом часов" },
};

export const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] as const;

export const DEFAULT_CALENDAR: IWorkCalendar = {
  weekendDays: [6, 7],
  workdayHours: 8,
  days: new Map(),
};

export const pad = (value: number) => String(value).padStart(2, "0");

export const dateKey = (year: number, month: number, day: number) =>
  `${year}-${pad(month)}-${pad(day)}`;

export const isoWeekday = (year: number, month: number, day: number) =>
  ((new Date(year, month - 1, day).getDay() + 6) % 7) + 1;

export const daysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();

/** Особый день важнее недельного графика. */
export const getDayState = (
  calendar: IWorkCalendar,
  year: number,
  month: number,
  day: number,
): TDayState => {
  const special = calendar.days.get(dateKey(year, month, day));
  if (special) return special.kind;
  return calendar.weekendDays.includes(isoWeekday(year, month, day)) ? "weekend" : "work";
};

/** Норма часов дня: 0 в выходной, свои часы в сокращённый день. */
export const getDayNorm = (calendar: IWorkCalendar, year: number, month: number, day: number) => {
  const state = getDayState(calendar, year, month, day);
  if (state === "weekend" || state === "holiday" || state === "day_off") return 0;
  if (state === "short") {
    return calendar.days.get(dateKey(year, month, day))?.hours ?? calendar.workdayHours;
  }
  return calendar.workdayHours;
};

export const getMonthNorm = (calendar: IWorkCalendar, year: number, month: number) => {
  const total = daysInMonth(year, month);
  const days = Array.from({ length: total }, (_, index) => index + 1);
  const norms = days.map((day) => getDayNorm(calendar, year, month, day));
  const working = norms.filter((norm) => norm > 0).length;
  return {
    calendar: total,
    working,
    off: total - working,
    holidays: days.filter((day) => getDayState(calendar, year, month, day) === "holiday").length,
    hours: norms.reduce((sum, norm) => sum + norm, 0),
  };
};

/** Праздники прошлого года на те же даты; уже отмеченные дни и 29 февраля пропускаем. */
export const getHolidaysToCopy = (calendar: IWorkCalendar, year: number): ICalendarDay[] =>
  [...calendar.days.values()].flatMap((item) => {
    if (item.kind !== "holiday" || !item.day.startsWith(`${year - 1}-`)) return [];
    const [, month = "", day = ""] = item.day.split("-");
    if (daysInMonth(year, Number(month)) < Number(day)) return [];
    const target = `${year}-${month}-${day}`;
    return calendar.days.has(target) ? [] : [{ ...item, day: target }];
  });
