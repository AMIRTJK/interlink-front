import type { Status } from "../../types";

export const INBOX_STATUS_STYLE: Record<Status, string> = {
"на резолюции": "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/35 dark:text-emerald-400 dark:border-emerald-800/50",
"на исполнении": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/35 dark:text-amber-400 dark:border-amber-800/50",
"на согласовании": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/35 dark:text-blue-400 dark:border-blue-800/50",
"на подпись": "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/35 dark:text-purple-400 dark:border-purple-800/50",
завершено: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-th-high dark:text-slate-300 dark:border-th-high",
};

export const TASK_TEMPLATES = [
  "Ознакомиться и утвердить документ",
  "Согласовать содержание",
  "Проверить и подписать",
  "Рассмотреть предложения",
];

export const VISA_STATUSES = ["на рассмотрении", "согласовано", "требует доработки"];
