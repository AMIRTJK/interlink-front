const LOCALE = "ru-RU";
const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (time: number): number => new Date(time).setHours(0, 0, 0, 0);

/** Подпись страницы в списке: «Сегодня», «Вчера», «11 декабря», «11 декабря 2025 г.». */
export const formatPageDate = (time: number, now: number): string => {
  // Округление гасит час перехода на летнее время.
  const days = Math.round((startOfDay(now) - startOfDay(time)) / DAY_MS);
  if (days === 0) return "Сегодня";
  if (days === 1) return "Вчера";
  const isSameYear = new Date(time).getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "long",
    ...(isSameYear ? {} : { year: "numeric" }),
  }).format(time);
};

export const formatTime = (time: number): string =>
  new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit" }).format(time);

/** «Понедельник, 14 декабря 2026 г.» */
export const formatLongDate = (time: number): string => {
  const label = new Intl.DateTimeFormat(LOCALE, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(time);
  return label.charAt(0).toUpperCase() + label.slice(1);
};
