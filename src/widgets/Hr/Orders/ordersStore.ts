import { Ban, FileCheck2, Send, Undo2 } from "lucide-react";
import { DOCUMENT_STATUS_META } from "../Documents/model";
import type { ISheetStore } from "../Documents/store";
import { ordersRepository } from "./storage";

export const ORDERS_KEY_ROOT = "hr-local-orders";

export const ORDER_STATUS_META: ISheetStore["statusMeta"] = {
  draft: { ...DOCUMENT_STATUS_META.draft, hint: "Приказ готовится: текст можно менять." },
  on_signing: {
    ...DOCUMENT_STATUS_META.on_signing,
    label: "На согласовании",
    hint: "Приказ на согласовании: текст закрыт от правок.",
  },
  signed: {
    ...DOCUMENT_STATUS_META.signed,
    hint: "Приказ подписан и защищён от изменений.",
  },
  cancelled: {
    ...DOCUMENT_STATUS_META.cancelled,
    label: "Отменён",
    hint: "Приказ отменён и хранится только для истории.",
  },
};

/** Чем лист приказа отличается от кадрового документа. */
export const ORDERS_STORE: ISheetStore = {
  keyRoot: ORDERS_KEY_ROOT,
  repository: ordersRepository,
  statusMeta: ORDER_STATUS_META,
  statusActions: {
    on_signing: {
      label: "Отправить на согласование",
      icon: Send,
      look: "primary",
      success: "Приказ отправлен на согласование",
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
      success: "Приказ снова можно править",
    },
    cancelled: { label: "Отменить приказ", icon: Ban, look: "danger", success: "Приказ отменён" },
  },
  hasSigner: true,
  texts: {
    statusTitle: "Статус приказа",
    signTitle: "Отметить подписание?",
    signText:
      "Это отметка о том, что приказ подписан, а не электронная подпись. В ходе работы сохранится и ваше имя, а изменить текст будет нельзя.",
    cancelTitle: "Отмена приказа",
    cancelText: "Отменённый приказ нельзя вернуть в работу — при необходимости создайте новый.",
    cancelConfirm: "Отменить приказ",
    cancelReason: "Причина отмены",
    filesTitle: "Основания и сканы",
    filesEmpty: "Прикрепите заявление, служебную записку или подписанный скан приказа.",
    saved: "Приказ сохранён новой версией",
  },
};
