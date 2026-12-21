// Слой интеграции модуля «Задачи» с backend /api/v1/tasks.
// Здесь функции маппинга сырых ответов API (типы — в apiTypes.ts) в доменную модель
// (Task / Colleague), которую используют UI-компоненты.

import type {
  Attachment,
  Colleague,
  Priority,
  Task,
  TaskStatus,
} from "./types";

import type { IApiAssignee, IApiAttachment, IApiTask } from "./apiTypes";

export type {
  IApiAssignee,
  IApiAttachment,
  IApiTask,
  IApiStats,
} from "./apiTypes";

/* ===================== HELPERS ===================== */

const VALID_STATUSES: TaskStatus[] = [
  "new",
  "in_progress",
  "review",
  "completed",
  "overdue",
];
const VALID_PRIORITIES: Priority[] = ["low", "medium", "high", "critical"];

const AVATAR_COLORS = [
  "bg-th-accent-500",
  "bg-emerald-500",
  "bg-purple-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-th-accent-500",
  "bg-teal-500",
  "bg-cyan-500",
  "bg-orange-500",
  "bg-pink-500",
];

/** Детерминированный цвет аватара по id — чтобы не «прыгал» между рендерами. */
export const colorFromId = (id: string | number): string => {
  const str = String(id);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

/** Инициалы из ФИО (максимум 2 буквы). */
export const initialsFromName = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

/** Форматирование размера файла: принимает байты (number) или готовую строку. */
export const formatFileSize = (size?: number | string | null): string => {
  if (size == null) return "";
  if (typeof size === "string") return size;
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(0)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const normalizeStatus = (status?: string | null): TaskStatus =>
  VALID_STATUSES.includes(status as TaskStatus)
    ? (status as TaskStatus)
    : "new";

const normalizePriority = (priority?: string | null): Priority =>
  VALID_PRIORITIES.includes(priority as Priority)
    ? (priority as Priority)
    : "medium";

const API_HOST = (import.meta.env.VITE_API_URL || "").replace(/\/api\/v1\/?$/, "");

export const resolveTaskPhotoUrl = (path?: string | null): string => {
  if (!path) return "";
  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  ) {
    return path;
  }
  const clean = path.replace(/^\/+/, "");
  if (clean.startsWith("storage/")) {
    return `${API_HOST}/${clean}`;
  }
  if (clean.startsWith("user-photos/")) {
    return `${API_HOST}/storage/${clean}`;
  }
  return `${API_HOST}/${clean}`;
};

/* ===================== MAPPERS ===================== */

export const mapAssigneeToColleague = (a: IApiAssignee): Colleague => {
  const name = String(a.full_name || a.name || "Без имени");
  const rawPhoto =
    a.photo_path ||
    a.photo_url ||
    (a as any).avatar ||
    (a as any).photo;
  return {
    id: String(a.id),
    name,
    role: String(a.position || a.role || ""),
    initials: initialsFromName(name),
    color: colorFromId(a.id),
    photo: resolveTaskPhotoUrl(rawPhoto),
  };
};

const EMPTY_ASSIGNEE: Colleague = {
  id: "",
  name: "Не назначен",
  role: "",
  initials: "—",
  color: "bg-slate-400",
};

const mapAttachment = (att: IApiAttachment): Attachment => {
  const name = String(att.name || att.file_name || att.original_name || "Файл");
  const ext = name.includes(".") ? name.split(".").pop()!.toUpperCase() : "";
  return {
    id: String(att.id),
    rawId: att.id,
    name,
    type: String(att.type || att.mime_type || ext || "FILE"),
    size: formatFileSize(att.size),
  };
};

export const mapApiTaskToTask = (item: IApiTask): Task => {
  const assignees = (item.assignees || []).map(mapAssigneeToColleague);
  const dueSource = item.due_date || item.planned_at || item.created_at || "";
  return {
    id: `TSK-${item.id}`,
    rawId: item.id,
    title: item.title || "",
    description: item.description || "",
    status:
      (item.is_overdue || item.status === "overdue") &&
      item.status !== "completed"
        ? "overdue"
        : normalizeStatus(item.status),
    priority: normalizePriority(item.priority),
    assignee: assignees[0] || EMPTY_ASSIGNEE,
    assignees,
    creator: item.creator ? mapAssigneeToColleague(item.creator) : null,
    dueDate: dueSource ? new Date(dueSource).toISOString() : "",
    createdAt: item.created_at
      ? new Date(item.created_at).toISOString()
      : new Date().toISOString(),
    tags: Array.isArray(item.tags) ? item.tags : [],
    progress: typeof item.progress === "number" ? item.progress : 0,
    attachments: (item.attachments || []).map(mapAttachment),
  };
};

const BOARD_COLUMNS: TaskStatus[] = [
  "new",
  "in_progress",
  "review",
  "completed",
  "overdue",
];

/** Маппит ответ /api/v1/tasks/board в колонки доменных задач. */
export const mapBoard = (res: unknown): Record<TaskStatus, Task[]> => {
  const r = res as { data?: unknown } | undefined;
  const cols = (r?.data ?? r) as Record<string, IApiTask[]> | undefined;
  const result = {
    new: [],
    in_progress: [],
    review: [],
    completed: [],
    overdue: [],
  } as Record<TaskStatus, Task[]>;
  if (cols) {
    BOARD_COLUMNS.forEach((key) => {
      const arr = cols[key];
      result[key] = Array.isArray(arr) ? arr.map(mapApiTaskToTask) : [];
    });
  }
  return result;
};

/**
 * Достаёт массив сущностей из ответа API, устойчиво к разным обёрткам:
 * `{ data: [...] }`, `{ data: { data: [...] } }`, либо сам массив.
 */
export const extractList = <T = unknown>(res: unknown): T[] => {
  const r = res as { data?: unknown } | undefined;
  if (Array.isArray(r)) return r as T[];
  if (Array.isArray(r?.data)) return r!.data as T[];
  const nested = (r?.data as { data?: unknown } | undefined)?.data;
  if (Array.isArray(nested)) return nested as T[];
  return [];
};

export { extractPagination, type Pagination } from "./pagination";
