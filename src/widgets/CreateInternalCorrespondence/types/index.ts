export type Status =
  | "на резолюции"
  | "на исполнении"
  | "на согласовании"
  | "на подпись"
  | "завершено";

// Ключи document_type из бэкенда (/internal-correspondences/meta).
// Подписи (Гузориш/Ариза/…) приходят из /meta, здесь — только ключи.
export type LetterType =
  | "guzorish"
  | "ariza"
  | "darkhost"
  | "malumotnoma"
  | "maktub";

// Ключи priority из бэкенда: low / normal / high (раньше было medium)
export type ImportanceLevel = "high" | "normal" | "low";

// Элемент справочника из /meta
export interface MetaOption {
  key: string;
  label: string;
}

export type PageOrientation = "portrait" | "landscape";

export interface RegistryItem {
  id: string;
  inboundNumber: string;
  outboundNumber: string;
  sender: string;
  date: string;
  subject: string;
  executor?: string;
  status: Status;
  isPinned?: boolean;
  isRead: boolean;
  priority?: string;
}

export interface RecipientOption {
  id: string;
  name: string;
  org: string;
  initials: string;
  color: string;
}

// Вложение письма. Живёт в двух состояниях, и их важно различать:
// выбранное в браузере (есть `file`) уходит на бэкенд ближайшим сохранением
// черновика, уже сохранённое (есть `url`) — только скачивается.
export interface AttachedFile {
  id: string;
  name: string;
  /** Размер, уже приведённый к «2.4 МБ» / «845 КБ» для показа на чипе. */
  size: string;
  type: string;
  /** Выбран в браузере и ещё не отправлен на сервер. */
  file?: File;
  /** Ссылка на скачивание; есть только у вложений, сохранённых на бэкенде. */
  url?: string;
  /**
   * Готовые ссылки от бэкенда (как отдаёт /my-files): просмотр в браузере
   * (inline) и скачивание — оба под /api/… с CORS и Bearer-токеном. Если бэкенд
   * их вернёт, фронт возьмёт именно их (см. createApiFileFromAttachedFile).
   */
  previewUrl?: string;
  downloadUrl?: string;
}

export interface Approver {
  id: string;
  approvalRecordId?: string;
  isInvited?: boolean;
  name: string;
  role: string;
  initials: string;
  color: string;
  approved: boolean;
  approving: boolean;
  comment: string;
  showCommentInput: boolean;
  dsApplied: boolean;
  dsLoading: boolean;
  status?: string;
  note?: string | null;
  decided_at?: string | null;
  /** Версия документа, на которой принято решение о согласовании. */
  versionId?: number | string | null;
  /** Готовая подпись версии решения, например «Версия 3.0». */
  versionLabel?: string | null;
  certSerial?: string | null;
  validUntil?: string | null;
}

export interface FinalSigner {
  id: string;
  isInvited?: boolean;
  name: string;
  role: string;
  initials: string;
  color: string;
  dsApplied: boolean;
  dsLoading: boolean;
  dsDeclined?: boolean;
  declineReason?: string;
  signedAt?: string | null;
  certSerial?: string | null;
  validUntil?: string | null;
}

export interface OrgStructureNode {
  id: string;
  name: string;
  position: string;
  initials: string;
  color: string;
  children?: OrgStructureNode[];
}
