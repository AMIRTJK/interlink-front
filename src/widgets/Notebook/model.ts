/** Заметка в том виде, в каком её отдаёт `GET /personal-tasks`. */
export interface IServerNote {
  id: number;
  title: string;
  description: string | null;
  status: string;
  base_status?: string;
  priority: string;
  due_date: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

/** Тело POST и PUT: сервер ждёт заметку целиком. */
export interface INoteForm {
  title: string;
  description: string;
  status: string;
  priority: string;
  due_date: string;
  tags: string[];
}

export interface INotebook {
  id: string;
  title: string;
  createdAt: number;
}

export interface ISection {
  id: string;
  notebookId: string;
  title: string;
  color: TSectionColor;
  createdAt: number;
}

export interface INoteDraft {
  title: string;
  html: string;
}

export interface INoteBackup extends INoteDraft {
  savedAt: number;
}

/** По чему узнать заметку, если она создалась, а ответ сервера не дошёл. */
export interface ICreationAttempt {
  /** Наибольший id до запроса: искать нужно среди более новых. */
  afterId: number;
  title: string;
  text: string;
}

/** Кто и когда начал создавать заметку на сервере: защита от двойного POST. */
export interface INoteCreation extends ICreationAttempt {
  owner: string;
  claimedAt: number;
}

/** Часть страницы, которой нет в API: раздел, оформление, неотправленные правки. */
export interface ILocalNote {
  key: string;
  noteId: number | null;
  sectionId: string | null;
  title: string;
  /** `null` — оформления нет, страницу показываем по тексту с сервера. */
  html: string | null;
  text: string;
  /** Заголовок и текст, которые были на сервере при последней синхронизации. */
  serverTitle: string;
  serverText: string;
  isPending: boolean;
  createdAt: number;
  savedAt: number;
  creation: INoteCreation | null;
  backup: INoteBackup | null;
  missingSince: number | null;
}

export type TLocalNoteSummary = Pick<
  ILocalNote,
  "key" | "noteId" | "sectionId" | "title" | "text" | "isPending" | "createdAt" | "savedAt"
> & { backupSavedAt: number | null };

export interface ILibrary {
  notebooks: INotebook[];
  sections: ISection[];
  notes: TLocalNoteSummary[];
}

export interface IAttachment {
  id: string;
  pageKey: string;
  name: string;
  mime: string;
  size: number;
  blob: Blob;
  createdAt: number;
}

export type TAttachmentInfo = Pick<IAttachment, "id" | "name" | "mime" | "size">;

/** Страница блокнота: заметка с сервера вместе с её локальной частью. */
export interface INotePage {
  key: string;
  noteId: number | null;
  sectionId: string | null;
  title: string;
  text: string;
  createdAt: number;
  updatedAt: number;
  /** Последние правки ещё не дошли до сервера. */
  isUnsent: boolean;
  backupSavedAt: number | null;
}

export interface ISectionView {
  id: string;
  title: string;
  /** `null` у раздела «Без раздела»: он не настраивается. */
  color: TSectionColor | null;
}

export type TPageSort = "updated" | "created" | "title";
export type TPane = "sections" | "pages" | "editor";
export type TLayoutMode = "wide" | "medium" | "narrow";

export type TServerProblemKind = "conflict" | "missing" | "failed";

export interface IServerProblem {
  kind: TServerProblemKind;
  message: string;
}

export interface ISaveState {
  isUnsaved: boolean;
  isSaving: boolean;
  title: string;
  localError: string | null;
  serverProblem: IServerProblem | null;
}

export const SECTION_COLORS = {
  sky: { label: "Голубой", value: "#0ea5e9" },
  violet: { label: "Фиолетовый", value: "#8b5cf6" },
  amber: { label: "Янтарный", value: "#d97706" },
  emerald: { label: "Зелёный", value: "#10b981" },
  rose: { label: "Розовый", value: "#f43f5e" },
  slate: { label: "Серый", value: "#64748b" },
} as const;

export type TSectionColor = keyof typeof SECTION_COLORS;

export const SECTION_COLOR_KEYS: readonly TSectionColor[] = [
  "sky",
  "violet",
  "amber",
  "emerald",
  "rose",
  "slate",
];

export const DEFAULT_NOTEBOOK: INotebook = {
  id: "default",
  title: "Моя записная книга",
  createdAt: 0,
};

export const PAGE_SORTS: readonly TPageSort[] = ["updated", "created", "title"];
export const PANES: readonly TPane[] = ["sections", "pages", "editor"];

export const NEW_NOTE_FIELDS = {
  status: "new",
  priority: "medium",
  due_date: "",
  tags: [] as string[],
};

export const TITLE_MAX_LENGTH = 255;
export const NAME_MAX_LENGTH = 80;
export const ATTACHMENT_MAX_MB = 25;

/** Картинки, которые браузер показывает сам. SVG прикладываем файлом. */
export const INLINE_IMAGE_TYPES: readonly string[] = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/bmp",
];

export const SAVE_DELAY_MS = 1000;
/** При непрерывном наборе всё равно сохраняем не реже этого срока. */
export const SAVE_MAX_WAIT_MS = 6000;
export const RETRY_DELAY_MS = 20_000;
/** Дольше этого заметку перед записью перечитываем: её могли изменить не здесь. */
export const SERVER_CHECK_TTL_MS = 30_000;

/**
 * Что остаётся в документе под листом: mb-4 страницы профиля (16px), pb-10 у
 * <main> (40px) и py-4 контейнера раскладки (16px).
 */
export const SHEET_BOTTOM_RESERVE_PX = 72;
export const SHEET_MIN_HEIGHT_PX = 520;

/** Ширина листа, а не окна: боковое меню портала забирает 256px. */
export const LAYOUT_BREAKPOINTS = { wide: 1080, medium: 720 } as const;

export const COLLAPSED_STORAGE_KEY = "notebookSectionsCollapsed";
export const LAST_PAGE_STORAGE_PREFIX = "notebookLastPage:";
