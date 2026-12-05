import dayjs from "dayjs";
import { getPriorityMeta, getStatusMeta } from "./lib";
import { IAnalyticsEventItem, IAnalyticsTaskItem } from "./detailsModel";

const DATE_FORMAT = "DD.MM.YYYY";
const DATE_TIME_FORMAT = "DD.MM.YYYY HH:mm";

export const formatDetailsDate = (value?: string | null): string => {
  if (!value) return "Без срока";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(DATE_FORMAT) : "Без срока";
};

export const formatDetailsDateTime = (value?: string | null): string => {
  if (!value) return "Дата не указана";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(DATE_TIME_FORMAT) : "Дата не указана";
};

/** Интервал события: «05.12.2026 10:00 — 11:30» или только начало. */
export const formatEventRange = (event: IAnalyticsEventItem): string => {
  const start = dayjs(event.start_at ?? undefined);
  if (!event.start_at || !start.isValid()) return "Дата не указана";
  const end = event.end_at ? dayjs(event.end_at) : null;
  if (!end || !end.isValid()) return start.format(DATE_TIME_FORMAT);
  const isSameDay = start.isSame(end, "day");
  return `${start.format(DATE_TIME_FORMAT)} — ${
    isSameDay ? end.format("HH:mm") : end.format(DATE_TIME_FORMAT)
  }`;
};

export interface ITaskBadges {
  statusLabel: string;
  statusColor: string;
  priorityLabel: string;
  priorityColor: string;
}

export const getTaskBadges = (task: IAnalyticsTaskItem): ITaskBadges => {
  const status = getStatusMeta(task.status);
  const priority = getPriorityMeta(task.priority);
  return {
    statusLabel: status?.name ?? task.status,
    statusColor: status?.fill ?? "#94a3b8",
    priorityLabel: priority?.name ?? task.priority,
    priorityColor: priority?.fill ?? "#94a3b8",
  };
};
