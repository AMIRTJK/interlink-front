import type { LucideIcon } from "lucide-react";
import type { ISheetRecord, TDocumentStatus } from "../model";
import type { createSheetRepository } from "../storage/sheetRepository";

type TRepository = ReturnType<typeof createSheetRepository<ISheetRecord>>;

export interface IStatusAction {
  label: string;
  icon: LucideIcon;
  look: "primary" | "secondary" | "danger";
  success: string;
}

/** Чем экран листа одного раздела отличается от другого: хранилище и слова. */
export interface ISheetStore {
  keyRoot: string;
  repository: Pick<
    TRepository,
    "get" | "saveContent" | "changeStatus" | "addFile" | "removeFile" | "getFileBlob" | "listVersions"
  >;
  statusMeta: Record<TDocumentStatus, { label: string; hint: string; chip: string; dot: string }>;
  /** Действие, которое переводит лист в этот статус. */
  statusActions: Record<TDocumentStatus, IStatusAction>;
  /** Спрашивать, кто и когда подписал: подписывает не тот, кто ставит отметку. */
  hasSigner: boolean;
  texts: {
    statusTitle: string;
    signTitle: string;
    signText: string;
    cancelTitle: string;
    cancelText: string;
    cancelConfirm: string;
    cancelReason: string;
    filesTitle: string;
    filesEmpty: string;
    saved: string;
  };
}
