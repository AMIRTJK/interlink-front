import React from "react";
import { Eye, CornerUpLeft, Forward, ShieldCheck, ClipboardList } from "lucide-react";
import type { ICorrespondenceUserContext, TCorrespondenceAction } from "@entities/correspondence";

export type TActionId = "seen" | "reply" | "forward" | "visor" | "task";

export interface Recipient {
  id: number;
  type: "to" | "cc";
  user?: {
    id: number;
    full_name: string;
  };
}

export interface ActionUser {
  id?: string | number;
  user_id?: string | number;
  correspondence_id?: string | number;
  link_type?: "reply" | "forward";
  status?: string;
  action_at?: string;
  acknowledged_at?: string;
  user?: {
    id?: string | number;
    full_name?: string;
    position?: string;
  };
}

export interface RegistryItem {
  id: string | number;
  reg_prefix?: string;
  my_prefix?: string;
  reg_number?: string;
  sender_name?: string | null;
  sent_at?: string;
  subject?: string;
  body?: string;
  status: string;
  is_unread?: boolean;
  recipients?: Recipient[];
  creator?: {
    id?: string | number;
    full_name: string;
    photo_url?: string | null;
    position?: string;
    department?: string;
  };
  priority?: string;
  acknowledged_users?: ActionUser[];
  replied_users?: ActionUser[];
  forwarded_users?: ActionUser[];
  reply_count?: number;
  forward_count?: number;
  attachments?: any[];
  visors?: any[];
  is_visor?: boolean;
  can_invite_visor?: boolean;
  can_create_assignment?: boolean;
  current_user_context?: ICorrespondenceUserContext | Record<string, unknown> | null;
}

export interface InternalCorrespondenceIncomingViewProps {
  item: RegistryItem;
  onBack: () => void;
}

export const inboxStatusStyle: Record<string, string> = {
  "на резолюции": "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/35 dark:text-emerald-400 dark:border-emerald-800/50",
  "на исполнении": "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/35 dark:text-amber-400 dark:border-amber-800/50",
  "на согласовании": "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/35 dark:text-blue-400 dark:border-blue-800/50",
  "на подпись": "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-900/35 dark:text-purple-400 dark:border-purple-800/50",
  завершено: "bg-slate-100 text-slate-600 border-slate-200",
  sent: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/35 dark:text-blue-400 dark:border-blue-800/50",
  draft: "bg-slate-100 text-slate-600 border-slate-200",
  to_register: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/35 dark:text-emerald-400 dark:border-emerald-800/50",
  to_visa: "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/35 dark:text-emerald-400 dark:border-emerald-800/50",
  to_execute: "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/35 dark:text-amber-400 dark:border-amber-800/50",
  to_approve: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/35 dark:text-blue-400 dark:border-blue-800/50",
  to_sign: "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-900/35 dark:text-purple-400 dark:border-purple-800/50",
  done: "bg-slate-100 text-slate-600 border-slate-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/35 dark:text-rose-400 dark:border-rose-800/50",
  approved: "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/35 dark:text-blue-400 dark:border-blue-800/50",
  signed: "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-900/35 dark:text-purple-400 dark:border-purple-800/50",
};

export const statusTranslations: Record<string, string> = {
  draft: "Черновик",
  to_register: "Регистрация",
  to_visa: "На резолюции",
  to_execute: "На исполнении",
  to_approve: "На согласовании",
  to_sign: "На подпись",
  done: "Завершено",
  cancelled: "Отклонено",
  sent: "Отправлено",
  approved: "Согласовано",
  signed: "Подписано",
};

export const priorityConfig: Record<string, { label: string; className: string }> = {
  high: {
    label: "Высокая",
    className: "bg-rose-50! text-rose-700! border-rose-100! dark:bg-rose-900/35! dark:text-rose-400! dark:border-rose-800/50!",
  },
  middle: {
    label: "Средняя",
    className: "bg-amber-50! text-amber-700! border-amber-100! dark:bg-amber-900/35! dark:text-amber-400! dark:border-amber-800/50!",
  },
  medium: {
    label: "Средняя",
    className: "bg-amber-50! text-amber-700! border-amber-100! dark:bg-amber-900/35! dark:text-amber-400! dark:border-amber-800/50!",
  },
  normal: {
    label: "Средняя",
    className: "bg-amber-50! text-amber-700! border-amber-100! dark:bg-amber-900/35! dark:text-amber-400! dark:border-amber-800/50!",
  },
  low: {
    label: "Низкая важность",
    className: "bg-slate-50! text-slate-600! border-slate-200!",
  },
};

export const ACTION_MENU_ITEMS: {
  id: TActionId;
  label: string;
  icon: React.ElementType;
  /** Действие из current_user_context.allowed_actions, разрешающее пункт меню */
  action: TCorrespondenceAction;
}[] = [
  { id: "seen", label: "Ознакомлен", icon: Eye, action: "acknowledge" },
  { id: "reply", label: "Ответить", icon: CornerUpLeft, action: "reply" },
  { id: "forward", label: "Перенаправить", icon: Forward, action: "forward" },
  {
    id: "visor",
    label: "Пригласить визирующего",
    icon: ShieldCheck,
    action: "invite_visor",
  },
  { id: "task", label: "Создать поручение", icon: ClipboardList, action: "create_assignment" },
];

export const NO_PERMISSION_HINT = "Действие недоступно для вашей роли в документе";

export const initialsOf = (fullName?: string) => {
  if (!fullName) return "?";
  const parts = fullName.trim().split(/\s+/);
  return (
    parts.length >= 2 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)
  ).toUpperCase();
};
