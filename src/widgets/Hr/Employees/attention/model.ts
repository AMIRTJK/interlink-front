import { Cake, FileClock, Flag, type LucideIcon, PartyPopper, UserRoundPen } from "lucide-react";
import type { IEmployee } from "../model";

export type TAttentionKind = "birthday" | "anniversary" | "probation" | "document" | "profile";
export type TAttentionGroup = "events" | "profiles";
export type TUrgency = "overdue" | "today" | "soon" | "normal";

export interface IAttentionItem {
  key: string;
  kind: TAttentionKind;
  employee: IEmployee;
  /** Только у сроков документов: нажатие открывает сам документ, а не сотрудника. */
  documentKey?: string;
  description: string;
  /** Пусто у незаполненных профилей: срока у них нет. */
  date: string;
  urgency: TUrgency;
}

export type TAttention = Record<TAttentionGroup, IAttentionItem[]>;

/** За сколько дней предупреждать о событии; последний день входит. */
export const HORIZON_DAYS = 30;
/** С какого остатка дней срок выделяется. */
export const SOON_DAYS = 7;
/** Срок по умолчанию: своего у сотрудника сервер не отдаёт. */
export const PROBATION_MONTHS = 3;

/** До этой длины список показан целиком, дальше — порциями. */
export const FULL_LIST_LIMIT = 100;
export const LIST_STEP = 50;

export const KIND_META: Record<TAttentionKind, { label: string; Icon: LucideIcon }> = {
  birthday: { label: "День рождения", Icon: Cake },
  anniversary: { label: "Годовщина работы", Icon: PartyPopper },
  probation: { label: "Испытательный срок", Icon: Flag },
  document: { label: "Срок документа", Icon: FileClock },
  profile: { label: "Незаполненный профиль", Icon: UserRoundPen },
};
