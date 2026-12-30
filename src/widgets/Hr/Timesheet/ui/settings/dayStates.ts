import type { TDayState } from "../../calendar";

const REST =
  "bg-red-500/10 font-semibold text-red-600 hover:bg-red-500/20 dark:text-red-400";

export const DAY_STATE_META: Record<TDayState, { label: string; className: string }> = {
  work: {
    label: "Рабочий день",
    className: "text-zinc-800 hover:bg-th-accent-500/10 dark:text-slate-100",
  },
  weekend: { label: "Выходной по графику", className: REST },
  holiday: {
    label: "Праздник",
    className: "bg-red-500/20 font-semibold text-red-600 hover:bg-red-500/30 dark:text-red-400",
  },
  day_off: { label: "Дополнительный выходной", className: REST },
  workday: {
    label: "Рабочий день (перенос)",
    className:
      "bg-sky-100 font-semibold text-sky-800 ring-1 ring-sky-500/40 hover:brightness-95 dark:bg-sky-900/40 dark:text-sky-300",
  },
  short: {
    label: "Сокращённый день",
    className:
      "bg-yellow-100 font-semibold text-yellow-800 hover:brightness-95 dark:bg-yellow-900/40 dark:text-yellow-300",
  },
};

export const LEGEND_STATES = ["weekend", "holiday", "day_off", "workday", "short"] as const;

export const formatDay = (day: string) =>
  new Date(`${day}T00:00:00`).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    weekday: "short",
  });
