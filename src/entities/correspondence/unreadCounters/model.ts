import { ApiRoutes } from "@shared/api";

export interface IUnreadSource {
  key: string;
  url: string;
  params: Record<string, string | number>;
}

export type TUnreadCounts = Record<string, number>;

// Отдельного счётчика непрочитанных у бэкенда нет: считаем is_unread по последним
// письмам. Непрочитанные почти всегда среди свежих, а больше сотни бейдж не уточнит.
export const UNREAD_SCAN_PER_PAGE = 100;

export const UNREAD_STALE_TIME = 30_000;

export const INTERNAL_INCOMING_UNREAD_SOURCES: IUnreadSource[] = [
  { key: "inbox", url: ApiRoutes.GET_INTERNAL_INCOMING, params: {} },
];

// Вкладки «Исходящих»: ключи совпадают с вкладками реестра, параметры — с запросами их списков.
export const INTERNAL_OUTGOING_UNREAD_SOURCES: IUnreadSource[] = [
  { key: "to_approve", url: ApiRoutes.GET_INTERNAL_TO_APPROVE, params: { type: "to_approve" } },
  { key: "approved", url: ApiRoutes.GET_INTERNAL_PROCESSED, params: { type: "approved" } },
  { key: "to_sign", url: ApiRoutes.GET_INTERNAL_TO_SIGN, params: { type: "to_sign" } },
  { key: "signed", url: ApiRoutes.GET_INTERNAL_PROCESSED, params: { type: "signed" } },
  { key: "sent", url: ApiRoutes.GET_INTERNAL_OUTGOING, params: { status: "sent" } },
  { key: "canceled", url: ApiRoutes.GET_INTERNAL_REJECTED, params: { type: "all" } },
];

// Вкладки «Черновиков»: список один, вкладка задаётся параметром status.
export const INTERNAL_DRAFTS_UNREAD_SOURCES: IUnreadSource[] = [
  { key: "draft", url: ApiRoutes.GET_INTERNAL_DRAFTS, params: { status: "draft" } },
  { key: "in-progress", url: ApiRoutes.GET_INTERNAL_DRAFTS, params: { status: "in-progress" } },
  { key: "completed", url: ApiRoutes.GET_INTERNAL_DRAFTS, params: { status: "completed" } },
];
