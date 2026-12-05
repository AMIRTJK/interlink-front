import type { IPersonalTask, TPriority, TTaskStatus } from "../model/types";

export const PRIORITY_OPTIONS = [
  { value: "low", label: "Низкий", color: "bg-slate-400", textColor: "text-slate-600", rank: 1 },
  { value: "medium", label: "Средний", color: "bg-th-accent-400", textColor: "text-th-accent-600", rank: 2 },
  { value: "high", label: "Высокий", color: "bg-orange-400", textColor: "text-orange-600", rank: 3 },
  { value: "critical", label: "Критический", color: "bg-red-500", textColor: "text-red-600", rank: 4 },
] as const;

export const STATUS_OPTIONS = [
  { value: "new", label: "Новая", color: "bg-sky-400", rank: 1 },
  { value: "in_progress", label: "В работе", color: "bg-th-accent-500", rank: 2 },
  { value: "review", label: "На проверке", color: "bg-purple-400", rank: 3 },
  { value: "completed", label: "Завершена", color: "bg-emerald-500", rank: 4 },
  { value: "overdue", label: "Просрочена", color: "bg-red-500", rank: 0 },
] as const;

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Для дат без времени (`YYYY-MM-DD`) сроком считается конец этого дня
 * по локальному времени (23:59:59.999), а не 00:00 UTC.
 */
export const getDueTimestamp = (iso?: string): number => {
  if (!iso) return 0;
  const match = DATE_ONLY_RE.exec(iso.trim());
  if (match) {
    const [, y, m, d] = match;
    return new Date(Number(y), Number(m) - 1, Number(d), 23, 59, 59, 999).getTime();
  }
  return new Date(iso).getTime();
};

export const formatDueDate = (iso?: string) => {
  if (!iso) return "";
  const match = DATE_ONLY_RE.exec(iso.trim());
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(iso);
  return date.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

export const getPriorityMeta = (p: TPriority) => {
  return PRIORITY_OPTIONS.find((o) => o.value === p) || PRIORITY_OPTIONS[1];
};

/**
 * Прогресс считает бэкенд (0 / 50 / 80 / 100 по статусу либо заданный вручную),
 * здесь только приводим значение к виду для вывода.
 */
export const getTaskProgress = (
  task: Pick<IPersonalTask, "progress">,
): number => {
  const value = Number(task.progress);
  return Number.isFinite(value) ? Math.round(Math.min(100, Math.max(0, value))) : 0;
};

/**
 * Просрочку считает бэкенд: у просроченной задачи приходит `is_overdue: true`
 * и `status: "overdue"`, исходный статус — в `base_status`.
 */
export const isTaskOverdue = (
  task: Pick<IPersonalTask, "status" | "base_status" | "is_overdue">,
): boolean =>
  task.status !== "completed" &&
  task.base_status !== "completed" &&
  (task.status === "overdue" || Boolean(task.is_overdue));

export const getTaskBaseStatus = (
  task: Pick<IPersonalTask, "status" | "base_status">,
): TTaskStatus =>
  task.status === "overdue" && task.base_status ? task.base_status : task.status;

export const getStatusMeta = (s: TTaskStatus) => {
  return STATUS_OPTIONS.find((o) => o.value === s) || STATUS_OPTIONS[0];
};

export const getCountdown = (dueDate?: string) => {
  if (!dueDate) return { text: "", type: "future" as const };
  const now = Date.now();
  const target = getDueTimestamp(dueDate);
  const diff = target - now;
  if (diff <= 0) return { text: "Просрочено", type: "overdue" as const };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return { text: `${days}д ${hours}ч`, type: "future" as const };
  return { text: `${hours}ч ${minutes}м`, type: "urgent" as const };
};
