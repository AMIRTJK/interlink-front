import type { IHrDocument } from "@entities/hr";
import type { IBlank } from "../Settings/blanks/model";
import type { TRequisiteValues } from "../Settings/organization/requisitesContext";

/** `a4` — лист с текстом в редакторе, `files` — сканы и загруженные файлы. */
export type TDocumentFormat = "a4" | "files";

export const DOCUMENT_STATUSES = ["draft", "on_signing", "signed", "cancelled"] as const;
export type TDocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export const DOCUMENT_STATUS_META: Record<
  TDocumentStatus,
  { label: string; hint: string; chip: string; dot: string }
> = {
  draft: {
    label: "Черновик",
    hint: "Документ готовится: текст можно менять.",
    chip: "bg-slate-100 text-slate-600 dark:bg-th-high dark:text-slate-300",
    dot: "bg-slate-400",
  },
  on_signing: {
    label: "На подписании",
    hint: "Документ ждёт подписи: текст закрыт от правок.",
    chip: "bg-amber-100 text-amber-800 dark:bg-amber-900/35 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  signed: {
    label: "Подписан",
    hint: "Подписание зафиксировано: документ защищён от изменений.",
    chip: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/35 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Аннулирован",
    hint: "Документ недействителен и хранится только для истории.",
    chip: "bg-rose-100 text-rose-700 dark:bg-rose-900/35 dark:text-rose-300",
    dot: "bg-rose-500",
  },
};

/** Куда документ можно перевести из каждого статуса. */
export const STATUS_TRANSITIONS: Record<TDocumentStatus, readonly TDocumentStatus[]> = {
  draft: ["on_signing", "cancelled"],
  on_signing: ["signed", "draft", "cancelled"],
  signed: ["cancelled"],
  cancelled: [],
};

export const PAGE_MARGINS = ["narrow", "normal", "wide"] as const;
export type TPageMargins = (typeof PAGE_MARGINS)[number];

/** Содержание листа A4: то, что хранит каждая версия. */
export interface IDocumentContent {
  html: string;
  /** `null` — без фирменного бланка. */
  blankId: string | null;
  margins: TPageMargins;
}

export interface IStatusEvent {
  id: string;
  status: TDocumentStatus;
  /** Момент смены (ISO). */
  at: string;
  author: string;
  /** Только у аннулирования. */
  reason: string;
  /** Кто подписал и когда (`YYYY-MM-DD`), если это не тот, кто поставил отметку. */
  signer?: string;
  signedOn?: string;
}

export interface IDocumentFile {
  id: string;
  name: string;
  mime: string;
  size: number;
  addedAt: string;
}

/** Лист временного хранилища: общее у кадрового документа и приказа. */
export interface ISheetRecord {
  id: string;
  title: string;
  number: string;
  /** У сканов статусов нет. */
  status: TDocumentStatus | null;
  createdAt: string;
  updatedAt: string;
  content: IDocumentContent | null;
  /** Бланк в том виде, каким он был при подписании. */
  blankSnapshot: IBlank | null;
  /** Реквизиты на нём в момент подписания; пусто — сервер их тогда не отдал. */
  requisitesSnapshot?: TRequisiteValues | null;
  history: IStatusEvent[];
  files: IDocumentFile[];
  /** Растёт с каждым изменением: по нему ловим правку того же документа в другой вкладке. */
  revision: number;
}

/** Документ временного хранилища портала. */
export interface ILocalDocument extends ISheetRecord {
  employeeId: number;
  typeId: string;
  format: TDocumentFormat;
  /** `YYYY-MM-DD` или `null` — бессрочно. */
  expiresAt: string | null;
}

export interface IDocumentVersion {
  id: string;
  documentId: string;
  index: number;
  savedAt: string;
  author: string;
  content: IDocumentContent;
}

/** Строка реестра и личного дела: документ сервера или временного хранилища. */
export interface IDocumentItem {
  /** Уникален среди обоих источников и стоит в адресе страницы документа. */
  key: string;
  source: "local" | "server";
  employeeId: number;
  /** `null` — вид с сервера, которого нет в каталоге. */
  typeId: string | null;
  typeName: string;
  categoryId: string;
  title: string;
  number: string;
  format: TDocumentFormat;
  status: TDocumentStatus | null;
  /** Статус сервера, которого портал не знает: показываем как пришёл. */
  rawStatus: string;
  issuedAt: string;
  updatedAt: string;
  expiresAt: string | null;
  filesCount: number;
  local: ILocalDocument | null;
  server: IHrDocument | null;
}

export const DOCUMENT_FILE_RULES = {
  maxMb: 20,
  mime: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  ext: ["jpg", "jpeg", "png", "webp", "pdf"],
} as const;
export const DOCUMENT_FILES_MAX = 10;
export const BATCH_MAX = 18;
export const CANCEL_REASON_MAX = 1000;
export const NO_NUMBER = "Без номера";
