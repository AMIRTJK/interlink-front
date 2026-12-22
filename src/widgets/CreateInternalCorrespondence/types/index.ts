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

/** Входящее письмо в окне выбора и в списке прикрепляемых. */
export interface IncomingLetterOption {
  id: string;
  subject: string;
  regNumber: string;
  date: string;
  sender: string;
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
