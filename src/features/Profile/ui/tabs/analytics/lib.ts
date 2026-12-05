/*
 * Типы и мапперы вкладки «Аналитика» личного кабинета.
 * Источник данных — GET /api/v1/personal-analytics: только личные задачи
 * (personal-tasks) и встречи текущего авторизованного пользователя.
 */

export type PersonalTaskStatus =
  | "new"
  | "in_progress"
  | "review"
  | "completed"
  | "overdue";

export type PersonalTaskPriority = "low" | "medium" | "high" | "critical";

/* ===================== Ответ API ===================== */
export interface IPersonalAnalyticsSummary {
  total_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  in_progress_tasks: number;
  completion_pct: number;
  avg_progress: number;
}

export interface IStatusBreakdownItem {
  status: PersonalTaskStatus;
  count: number;
}

export interface IPriorityBreakdownItem {
  priority: PersonalTaskPriority;
  count: number;
}

export interface IProgressItem {
  id: number;
  title: string;
  short_title: string;
  progress: number;
  status: PersonalTaskStatus;
  priority: PersonalTaskPriority;
  due_date: string;
}

export interface IEventsByMonthItem {
  month: number; // 1-12
  count: number;
}

export interface IPersonalAnalyticsData {
  year: number;
  summary: IPersonalAnalyticsSummary;
  tasks: {
    status_breakdown: IStatusBreakdownItem[];
    priority_breakdown: IPriorityBreakdownItem[];
    progress_items: IProgressItem[];
  };
  calendar: {
    events_by_month: IEventsByMonthItem[];
  };
}

export interface IPersonalAnalyticsResponse {
  success: boolean;
  message: string;
  data: IPersonalAnalyticsData;
}

/* ===================== View-model для графиков ===================== */
// type-алиасы (не interface): у них есть неявная индексная сигнатура, поэтому
// они присваиваются к типу data recharts (ChartDataInput).
export type ICategoricalDatum = {
  // key нужен детализации: по нему строится фильтр запроса списка задач.
  key: PersonalTaskStatus | PersonalTaskPriority;
  name: string;
  value: number;
  fill: string;
};

export type IProgressDatum = {
  id: number;
  name: string;
  progress: number;
  fullTitle: string;
  status: PersonalTaskStatus;
  statusLabel: string;
  statusColor: string;
  dueDate?: string;
};

export type IMonthlyDatum = {
  month: string;
  fullMonth: string;
  // Номер месяца 1-12: его ждёт запрос списка событий месяца.
  monthNumber: number;
  count: number;
};

/* ===================== Справочники (порядок / подписи / цвета) ===================== */
// Короткие названия месяцев для оси событий календаря (index = month - 1).
export const MONTH_LABELS_SHORT = [
  "Янв", "Фев", "Мар", "Апр", "Май", "Июн",
  "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек",
] as const;

export const MONTH_LABELS_FULL = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь",
] as const;

// Порядок, подписи и цвета зафиксированы на фронте, чтобы дизайн графиков
// не зависел от порядка элементов в ответе API.
const STATUS_META: { key: PersonalTaskStatus; name: string; fill: string }[] = [
  { key: "new", name: "Новая", fill: "#94a3b8" },
  { key: "in_progress", name: "В работе", fill: "#3b82f6" },
  { key: "review", name: "На ревью", fill: "#8b5cf6" },
  { key: "completed", name: "Завершена", fill: "#10b981" },
  { key: "overdue", name: "Просрочена", fill: "#ef4444" },
];

const PRIORITY_META: { key: PersonalTaskPriority; name: string; fill: string }[] = [
  { key: "low", name: "Низкий", fill: "#94a3b8" },
  { key: "medium", name: "Средний", fill: "#3b82f6" },
  { key: "high", name: "Высокий", fill: "#f97316" },
  { key: "critical", name: "Критичный", fill: "#ef4444" },
];

/* ===================== Мапперы: API → данные графиков ===================== */
export const mapStatusBreakdown = (
  items: IStatusBreakdownItem[] = [],
): ICategoricalDatum[] => {
  const counts = new Map(items.map((i) => [i.status, i.count]));
  return STATUS_META.map((m) => ({
    key: m.key,
    name: m.name,
    value: counts.get(m.key) ?? 0,
    fill: m.fill,
  }));
};

export const mapPriorityBreakdown = (
  items: IPriorityBreakdownItem[] = [],
): ICategoricalDatum[] => {
  const counts = new Map(items.map((i) => [i.priority, i.count]));
  return PRIORITY_META.map((m) => ({
    key: m.key,
    name: m.name,
    value: counts.get(m.key) ?? 0,
    fill: m.fill,
  }));
};

export const mapProgressItems = (
  items: IProgressItem[] = [],
): IProgressDatum[] => {
  const statusMap = new Map(STATUS_META.map((m) => [m.key, m]));
  return items.map((t) => {
    const meta = statusMap.get(t.status);
    return {
      id: t.id,
      name: t.short_title || t.title.slice(0, 14),
      progress: t.progress,
      fullTitle: t.title,
      status: t.status,
      statusLabel: meta?.name ?? t.status,
      statusColor: meta?.fill ?? "#94a3b8",
      dueDate: t.due_date,
    };
  });
};

export const mapEventsByMonth = (
  items: IEventsByMonthItem[] = [],
): IMonthlyDatum[] =>
  items.map((e) => ({
    month: MONTH_LABELS_SHORT[e.month - 1] ?? String(e.month),
    fullMonth: MONTH_LABELS_FULL[e.month - 1] ?? String(e.month),
    monthNumber: e.month,
    count: e.count,
  }));

/* ===================== Доступ к справочникам статусов/приоритетов ===================== */
export const getStatusMeta = (status: PersonalTaskStatus) =>
  STATUS_META.find((m) => m.key === status);

export const getPriorityMeta = (priority: PersonalTaskPriority) =>
  PRIORITY_META.find((m) => m.key === priority);

// Сужение строки из графика до доменного union без приведения типов.
export const toTaskStatus = (
  value: string,
): PersonalTaskStatus | undefined =>
  STATUS_META.find((m) => m.key === value)?.key;

export const toTaskPriority = (
  value: string,
): PersonalTaskPriority | undefined =>
  PRIORITY_META.find((m) => m.key === value)?.key;
