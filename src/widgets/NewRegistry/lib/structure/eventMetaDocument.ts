import {
  Inbox,
  Handshake,
  Signature,
  LoaderCircle,
  X,
  FileText,
  Undo,
} from "lucide-react";
import { FileSignatureIcon } from "../../ui/newRegistry/FileSignatureIcon";
import { ITimelineEvent } from "./types";
import { formatVersionLabel } from "./formatters";
import { getTargetUserName } from "./timelineEvents";

export const getDocumentFlowEventMeta = (event: ITimelineEvent) => {
  const type = event.type;
  const action = event.action;

  if (type === "document_created" || action === "created") {
    return {
      icon: Inbox,
      ring: "bg-blue-100 dark:bg-blue-900/40",
      iconColor: "text-blue-500",
      badge: "bg-blue-100 dark:bg-blue-900/40 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300",
      title: "Создал документ",
      badgeText: "Черновик",
    };
  }

  if (type === "version_created" || action === "version_created") {
    const rawVersion = event.data?.version ?? event.data?.version_number;
    const versionLabel = formatVersionLabel(rawVersion);
    return {
      icon: FileText,
      ring: "bg-slate-100 dark:bg-th-high",
      iconColor: "text-slate-500",
      badge: "bg-slate-100 dark:bg-th-high border-slate-200 dark:border-th-higher text-slate-700 dark:text-slate-300",
      title: versionLabel ? `Создал новую версию (${versionLabel})` : "Создал новую версию",
      badgeText: versionLabel || "Версия",
    };
  }

  if (
    type === "version_selected_for_signature" ||
    type === "version_selected" ||
    action === "version_selected_for_signing" ||
    action === "version_selected"
  ) {
    const rawVersion = event.data?.version ?? event.data?.version_number;
    const versionLabel = formatVersionLabel(rawVersion);
    return {
      icon: FileSignatureIcon,
      ring: "bg-yellow-100 dark:bg-yellow-900/40",
      iconColor: "text-yellow-600",
      badge: "bg-yellow-100 dark:bg-yellow-900/40 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300",
      title: versionLabel
        ? `Выбрал версию для подписи (${versionLabel})`
        : "Выбрал версию для подписи",
      badgeText: "Для подписи",
    };
  }

  if (type === "approval_invited" || action === "approval_invited") {
    const targetName = getTargetUserName(event);
    const title = targetName
      ? `Пригласил на согласование ${targetName}`
      : "Пригласил на согласование";
    return {
      icon: LoaderCircle,
      ring: "bg-orange-100 dark:bg-orange-900/40",
      iconColor: "text-orange-500",
      badge: "bg-orange-100 dark:bg-orange-900/40 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300",
      title,
      badgeText: "Согласование",
    };
  }

  if (type === "approval_result" || action === "approved" || action === "returned") {
    const isApproved = action === "approved";
    return {
      icon: isApproved ? Handshake : X,
      ring: isApproved ? "bg-th-accent-100 dark:bg-th-accent-900/40" : "bg-rose-100 dark:bg-rose-900/40",
      iconColor: isApproved ? "text-th-accent-500" : "text-rose-500",
      badge: isApproved
        ? "bg-th-accent-100 dark:bg-th-accent-900/40 border-th-accent-200 dark:border-th-accent-800 text-th-accent-700 dark:text-th-accent-300"
        : "bg-rose-100 dark:bg-rose-900/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300",
      title: isApproved ? "Согласовал документ" : "Вернул документ",
      badgeText: isApproved ? "Согласовано" : "Возвращено",
    };
  }

  if (type === "signer_invited" || action === "signer_invited") {
    const targetName = getTargetUserName(event);
    const title = targetName
      ? `Пригласил на подписание ${targetName}`
      : "Пригласил на подписание";
    return {
      icon: FileSignatureIcon,
      ring: "bg-yellow-100 dark:bg-yellow-900/40",
      iconColor: "text-yellow-600",
      badge: "bg-yellow-100 dark:bg-yellow-900/40 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300",
      title,
      badgeText: "На подпись",
    };
  }

  if (type === "document_signed" || action === "signed") {
    return {
      icon: Signature,
      ring: "bg-purple-100 dark:bg-purple-900/40",
      iconColor: "text-purple-500",
      badge: "bg-purple-100 dark:bg-purple-900/40 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300",
      title: "Подписал документ",
      badgeText: "Подписан",
    };
  }

  if (
    type === "signature_declined" ||
    action === "declined" ||
    event.data?.status === "declined"
  ) {
    return {
      icon: X,
      ring: "bg-rose-100 dark:bg-rose-900/40",
      iconColor: "text-rose-500",
      badge: "bg-rose-100 dark:bg-rose-900/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300",
      title: "Отклонил подпись",
      badgeText: "Отклонено",
    };
  }

  if (
    type === "signature_revoked" ||
    action === "revoked" ||
    event.data?.status === "revoked"
  ) {
    return {
      icon: Undo,
      ring: "bg-amber-100 dark:bg-amber-900/40",
      iconColor: "text-amber-500",
      badge: "bg-amber-100 dark:bg-amber-900/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300",
      title: "Отменил подпись",
      badgeText: "Отменено",
    };
  }

  return undefined;
};
