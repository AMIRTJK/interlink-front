import { Ban, FileCheck2, Send, Undo2 } from "lucide-react";
import { DOCUMENTS_KEY_ROOT } from "../api/keys";
import { DOCUMENT_STATUS_META } from "../model";
import { documentsRepository } from "../storage";
import type { ISheetStore } from "./model";

export const DOCUMENTS_STORE: ISheetStore = {
  keyRoot: DOCUMENTS_KEY_ROOT,
  repository: documentsRepository,
  statusMeta: DOCUMENT_STATUS_META,
  statusActions: {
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
  },
  hasSigner: false,
  texts: {
    statusTitle: "Статус документа",
    signTitle: "Отметить подписание?",
    signText:
      "Это отметка о том, что документ подписан, а не электронная подпись. В ходе работы останутся ваше имя и дата, а изменить текст будет нельзя.",
    cancelTitle: "Аннулирование документа",
    cancelText:
      "Аннулированный документ нельзя вернуть в работу — при необходимости создайте новый.",
    cancelConfirm: "Аннулировать",
    cancelReason: "Причина аннулирования",
    filesTitle: "Файлы и сканы",
    filesEmpty: "Файлов пока нет. Прикрепите скан или подписанный оригинал.",
    saved: "Документ сохранён новой версией",
  },
};
