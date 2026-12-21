import {
  Send,
  Clock,
  FileText,
  MessageSquare,
  Eye,
  ClipboardList,
  ClipboardCheck,
  CheckCircle2,
} from "lucide-react";
import { ITimelineEvent } from "./types";
import { getTargetUserName } from "./timelineEvents";
import { getDocumentFlowEventMeta } from "./eventMetaDocument";

export const getEventMeta = (event: ITimelineEvent) => {
  const type = event.type;
  const action = event.action;

  const documentFlowMeta = getDocumentFlowEventMeta(event);
  if (documentFlowMeta) return documentFlowMeta;

  if (
    type === "visor_invited" ||
    action === "visor_invited" ||
    type === "internal_correspondence.visor_invited" ||
    action === "internal_correspondence.visor_invited" ||
    type === "internal_correspondence_visor_invited" ||
    action === "internal_correspondence_visor_invited"
  ) {
    const targetName = getTargetUserName(event);
    const title = targetName
      ? `Пригласил визирующего ${targetName}`
      : "Пригласил визирующего";
    return {
      icon: Eye,
      ring: "bg-violet-100 dark:bg-violet-900/40",
      iconColor: "text-violet-500",
      badge:
        "bg-violet-100 dark:bg-violet-900/40 border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300",
      title,
      badgeText: "Визирующий",
    };
  }

  if (type === "resolution_created" || action === "resolution_created") {
    return {
      icon: FileText,
      ring: "bg-indigo-100 dark:bg-indigo-900/40",
      iconColor: "text-indigo-500",
      badge:
        "bg-th-accent-100 dark:bg-th-accent-900/40 border-th-accent-200 dark:border-th-accent-800 text-th-accent-700 dark:text-th-accent-300",
      title: "Создал резолюцию",
      badgeText: "Резолюция",
    };
  }

  if (
    type === "assignment_created" ||
    action === "assignment_created" ||
    type === "internal_correspondence.assignment_created" ||
    action === "internal_correspondence.assignment_created" ||
    type === "internal_correspondence_assignment_created" ||
    action === "internal_correspondence_assignment_created"
  ) {
    const targetName = getTargetUserName(event);
    const title = targetName
      ? `Создал поручение для ${targetName}`
      : "Создал поручение";
    return {
      icon: ClipboardList,
      ring: "bg-indigo-100 dark:bg-indigo-900/40",
      iconColor: "text-indigo-500",
      badge:
        "bg-th-accent-100 dark:bg-th-accent-900/40 border-th-accent-200 dark:border-th-accent-800 text-th-accent-700 dark:text-th-accent-300",
      title,
      badgeText: "Поручение",
    };
  }

  if (
    type === "assignment_submitted" ||
    action === "assignment_submitted" ||
    type === "internal_correspondence_assignment_submitted" ||
    action === "internal_correspondence_assignment_submitted"
  ) {
    return {
      icon: ClipboardCheck,
      ring: "bg-blue-100 dark:bg-blue-900/40",
      iconColor: "text-blue-500",
      badge:
        "bg-th-accent-100 dark:bg-th-accent-900/40 border-th-accent-200 dark:border-th-accent-800 text-th-accent-700 dark:text-th-accent-300",
      title: "Исполнил поручение",
      badgeText: "Исполнено",
    };
  }

  if (
    type === "assignment_reviewed" ||
    action === "assignment_reviewed" ||
    type === "internal_correspondence_assignment_reviewed" ||
    action === "internal_correspondence_assignment_reviewed"
  ) {
    return {
      icon: CheckCircle2,
      ring: "bg-emerald-100 dark:bg-emerald-900/40",
      iconColor: "text-emerald-500",
      badge:
        "bg-emerald-100 dark:bg-emerald-900/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300",
      title: "Проверил поручение",
      badgeText: "Проверено",
    };
  }

  if (type === "comment_created" || action === "comment_created") {
    return {
      icon: MessageSquare,
      ring: "bg-sky-100 dark:bg-sky-900/40",
      iconColor: "text-sky-500",
      badge:
        "bg-sky-100 dark:bg-sky-900/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300",
      title: "Оставил комментарий",
      badgeText: "Комментарий",
    };
  }

  if (type === "document_sent" || action === "sent") {
    return {
      icon: Send,
      ring: "bg-green-100 dark:bg-green-900/40",
      iconColor: "text-green-500",
      badge: "bg-green-100 dark:bg-green-900/40 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300",
      title: "Отправил документ",
      badgeText: "Отправлено",
    };
  }

  return {
    icon: Clock,
    ring: "bg-slate-100 dark:bg-th-high",
    iconColor: "text-slate-400",
    badge: "bg-slate-100 dark:bg-th-high border-slate-200 dark:border-th-higher text-slate-600 dark:text-slate-300",
    title: action || type,
    badgeText: action || "Событие",
  };
};
