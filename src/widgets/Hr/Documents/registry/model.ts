import type { IEmployee } from "../../Employees/model";
import type { IDocumentItem, TDocumentStatus } from "../model";

export const REGISTRY_VIEWS = ["table", "cards"] as const;
export type TRegistryView = (typeof REGISTRY_VIEWS)[number];

export const REGISTRY_FILTERS = [
  { value: "all", label: "Все" },
  { value: "has", label: "Есть документы" },
  { value: "none", label: "Нет документов" },
  { value: "on_signing", label: "На подписании" },
  { value: "signed", label: "Подписанные" },
  { value: "draft", label: "Черновики" },
  { value: "cancelled", label: "Аннулированные" },
  { value: "deadline", label: "Истекает срок" },
] as const;
export type TRegistryFilter = (typeof REGISTRY_FILTERS)[number]["value"];

export const DEFAULT_PAGE_SIZE = 20;
/** Сколько документов видно на карточке и в строке таблицы. */
export const PREVIEW_SIZE = 2;

/** Подписи счётчиков: здесь документы, а не один документ, как в `DOCUMENT_STATUS_META`. */
export const STATUS_COUNT_LABELS: Record<TDocumentStatus, string> = {
  signed: "Подписано",
  on_signing: "На подписании",
  draft: "Черновики",
  cancelled: "Аннулировано",
};
export const STATUS_COUNT_ORDER = ["signed", "on_signing", "draft", "cancelled"] as const;

export type TDeadline = "expired" | "expiring";

/** Сотрудник и всё его дело. */
export interface IRegistryRow {
  employee: IEmployee;
  documents: IDocumentItem[];
  statusCounts: Record<TDocumentStatus, number>;
  deadlineCounts: Record<TDeadline, number>;
  /** Изменение самого свежего документа; пусто, если документов или дат нет. */
  updatedAt: string;
}

export interface IFoundRow extends IRegistryRow {
  /** Документы, в которых нашлось искомое; `null` — подошёл сам сотрудник. */
  matched: IDocumentItem[] | null;
}

export interface ISelectedRow extends IRegistryRow {
  /** Что показать чипами: подходящие под поиск и фильтр, свежие — первыми. */
  preview: IDocumentItem[];
}
