import { ITaskItem, months } from "../model";

const PROGRESS_COLOR = {
  neutral: "#E5E7EB",
  warning: "#FFAC33",
  overdue: "#E12B2B",
} as const;

/** Просрочку считает бэкенд (`is_overdue` / `status: "overdue"`). */
export const isTaskOverdue = (task: Pick<ITaskItem, "status" | "is_overdue">): boolean =>
  task.status === "overdue" || Boolean(task.is_overdue);

/** Исходный статус просроченной задачи приходит в `base_status`. */
export const getTaskBaseStatus = (task: Pick<ITaskItem, "status" | "base_status">): string =>
  task.status === "overdue" && task.base_status ? task.base_status : task.status;

export const getTaskProgressColor = (task: ITaskItem): string => {
  if (isTaskOverdue(task)) return PROGRESS_COLOR.overdue;
  if (!task.started_at || !task.planned_at) return PROGRESS_COLOR.neutral;

  const start = new Date(task.started_at).getTime();
  const end = new Date(task.planned_at).getTime();
  const now = Date.now();

  if (now <= start) return PROGRESS_COLOR.neutral;

  const midPoint = start + (end - start) / 2;

  return now >= midPoint ? PROGRESS_COLOR.warning : PROGRESS_COLOR.neutral;
};

export const formatDate = (dateString: string | null) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const day = date.getDate();
  const month = months[date.getMonth()];
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${day} ${month}, ${hours}:${minutes}`;
};
