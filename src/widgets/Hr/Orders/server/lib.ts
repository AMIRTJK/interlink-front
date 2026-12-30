import type { TOrderStatus } from "./model";

export const ORDER_STATUS_CONFIG: Record<
  TOrderStatus,
  { bg: string; text: string; dot: string; count: string }
> = {
  draft: {
    bg: "bg-slate-100 dark:bg-th-high",
    text: "text-slate-600 dark:text-slate-300",
    dot: "bg-slate-400",
    count: "text-slate-400 dark:text-slate-400",
  },
  pending: {
    bg: "bg-amber-100 dark:bg-amber-900/35",
    text: "text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    count: "text-amber-500 dark:text-amber-400",
  },
  signed: {
    bg: "bg-emerald-100 dark:bg-emerald-900/35",
    text: "text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
    count: "text-emerald-500 dark:text-emerald-400",
  },
  approved: {
    bg: "bg-blue-100 dark:bg-blue-900/35",
    text: "text-blue-700 dark:text-blue-300",
    dot: "bg-blue-500",
    count: "text-blue-500 dark:text-blue-400",
  },
};

export const ORDER_STATUS_FALLBACK = {
  bg: "bg-slate-100 dark:bg-th-high",
  text: "text-slate-500 dark:text-slate-400",
  dot: "bg-slate-400",
};

export const getStatusConfig = (status: string) =>
  ORDER_STATUS_CONFIG[status as TOrderStatus] || ORDER_STATUS_FALLBACK;

const RU_MONTHS_GEN = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

const splitDate = (dateStr: string, separator: string) => {
  const [first, second, third, ...rest] = dateStr.split(separator);
  if (first === undefined || second === undefined || third === undefined || rest.length > 0) {
    return null;
  }
  return [first, second, third] as const;
};

const toMonthName = (month: string) => RU_MONTHS_GEN[parseInt(month, 10) - 1] ?? month;

export const parseDate = (dateStr: string) => {
  const dotParts = splitDate(dateStr, ".");
  if (dotParts) {
    const [day, month, year] = dotParts;
    return { day, month: toMonthName(month), year };
  }

  const isoParts = splitDate(dateStr, "-");
  if (isoParts) {
    const [year, month, day] = isoParts;
    return { day, month: toMonthName(month), year };
  }

  return { day: "___", month: "______", year: "____" };
};
