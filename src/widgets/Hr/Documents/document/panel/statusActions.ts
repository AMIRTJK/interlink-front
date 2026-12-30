import { Ban, FileCheck2, Send, Undo2, type LucideIcon } from "lucide-react";
import type { TDocumentStatus } from "../../model";

interface IStatusAction {
  label: string;
  icon: LucideIcon;
  look: "primary" | "secondary" | "danger";
  success: string;
}

/** Действие, которое переводит документ в этот статус. */
export const STATUS_ACTIONS: Record<TDocumentStatus, IStatusAction> = {
  on_signing: {
    label: "Отправить на подписание",
    icon: Send,
    look: "primary",
    success: "Документ отправлен на подписание",
  },
  signed: {
    label: "Отметить подписание",
    icon: FileCheck2,
    look: "primary",
    success: "Подписание отмечено",
  },
  draft: {
    label: "Вернуть в черновик",
    icon: Undo2,
    look: "secondary",
    success: "Документ снова можно править",
  },
  cancelled: {
    label: "Аннулировать документ",
    icon: Ban,
    look: "danger",
    success: "Документ аннулирован",
  },
};
