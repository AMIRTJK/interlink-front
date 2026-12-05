/*
 * Модель детализации показателей аналитики.
 * Клик по сегменту графика / столбцу / легенде / KPI-карточке превращается
 * в TAnalyticsDetailsTarget, по которому хуки в api/ запрашивают список.
 */

import {
  MONTH_LABELS_FULL,
  PersonalTaskPriority,
  PersonalTaskStatus,
} from "./lib";

export const DETAILS_PER_PAGE = 10;

export interface ITaskDetailsTarget {
  kind: "tasks";
  status?: PersonalTaskStatus;
  priority?: PersonalTaskPriority;
}

export interface IEventDetailsTarget {
  kind: "events";
  month: number;
  year?: number;
}

export type TAnalyticsDetailsTarget = ITaskDetailsTarget | IEventDetailsTarget;

/* ===================== Ответы API ===================== */
export interface IPaginatedPayload<T> {
  current_page?: number;
  data?: T[];
  last_page?: number;
  per_page?: number;
  total?: number;
}

export interface IPaginatedResponse<T> {
  success?: boolean;
  message?: string;
  data?: IPaginatedPayload<T> | T[];
}

/*
 * Штатный формат — пагинация Laravel в data (элементы в data.data, количество
 * в data.total). Если ручка отдаёт массив прямо в data, считаем его одной
 * страницей, чтобы список не оставался пустым.
 */
export const unwrapList = <T>(
  response?: IPaginatedResponse<T>,
): { items: T[]; total: number } => {
  const payload = response?.data;
  if (!payload) return { items: [], total: 0 };
  if (Array.isArray(payload)) {
    return { items: payload, total: payload.length };
  }
  const items = payload.data ?? [];
  return { items, total: payload.total ?? items.length };
};

export interface IAnalyticsTaskItem {
  id: number;
  title: string;
  description?: string | null;
  status: PersonalTaskStatus;
  priority: PersonalTaskPriority;
  progress?: number | null;
  due_date?: string | null;
  tags?: string[] | null;
  is_overdue?: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface IAnalyticsEventItem {
  id: number;
  title: string;
  description?: string | null;
  start_at?: string | null;
  end_at?: string | null;
  color?: string | null;
  status?: string | null;
  participants?: { id: number; full_name?: string | null }[] | null;
}

export interface IEntityResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

/*
 * Часть ручек бэкенда отдаёт сущность прямо в корне ответа, а не в data,
 * поэтому разворачиваем оба варианта.
 */
const isWrapped = <T>(
  response: IEntityResponse<T> | T,
): response is IEntityResponse<T> =>
  typeof response === "object" && response !== null && "data" in response;

export const unwrapEntity = <T extends { id: number }>(
  response?: IEntityResponse<T> | T,
): T | undefined => {
  if (!response) return undefined;
  return isWrapped(response) ? response.data : response;
};

/* ===================== Заголовки детализации ===================== */
const STATUS_TITLES: Record<PersonalTaskStatus, string> = {
  new: "Новые задачи",
  in_progress: "Задачи в работе",
  review: "Задачи на ревью",
  completed: "Завершённые задачи",
  overdue: "Просроченные задачи",
};

const PRIORITY_TITLES: Record<PersonalTaskPriority, string> = {
  low: "Задачи с низким приоритетом",
  medium: "Задачи со средним приоритетом",
  high: "Задачи с высоким приоритетом",
  critical: "Задачи с критичным приоритетом",
};

export const buildDetailsTitle = (target: TAnalyticsDetailsTarget): string => {
  if (target.kind === "events") {
    const monthLabel = MONTH_LABELS_FULL[target.month - 1] ?? String(target.month);
    return target.year
      ? `События: ${monthLabel} ${target.year}`
      : `События: ${monthLabel}`;
  }
  if (target.status) return STATUS_TITLES[target.status];
  if (target.priority) return PRIORITY_TITLES[target.priority];
  return "Задачи";
};
