import type { ReactNode } from "react";

export interface IAssignmentPerson {
  id?: number | string;
  fullName: string;
  photo?: string | null;
  initials?: string;
}

export type TAssignmentTextMode = "personal" | "template";

export const CARD_CLS =
  "rounded-xl border border-slate-200/80 dark:border-th-high bg-white dark:bg-th-base/60 px-3 py-2";
export const LABEL_CLS =
  "text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 block";

export interface IAssignmentStatusOption {
  value: string;
  label: string;
}

export interface IAssignmentSignature {
  signer: IAssignmentPerson;
  isSigned?: boolean;
  dateText?: string;
  onDetailsClick?: () => void;
}

export const DEFAULT_ASSIGNMENT_TEMPLATES: readonly string[] = [
  "Барои таҳлил ва пешниҳоди хулоса.",
  "Барои баррасӣ ва иҷро.",
  "Барои маълумот ва чораандешӣ.",
  "Для рассмотрения и исполнения.",
];

export const getPersonInitials = (fullName?: string): string => {
  if (!fullName) return "";
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.slice(0, 2) || "").toUpperCase();
};

export interface IAssignmentResolutionModalProps {
  open: boolean;
  onClose: () => void;
  leader: IAssignmentPerson;
  emblemSrc?: string;
  executor?: IAssignmentPerson | null;
  executorSlot?: ReactNode;
  textMode?: TAssignmentTextMode;
  onTextModeChange?: (mode: TAssignmentTextMode) => void;
  templates?: readonly string[];
  text: string;
  onTextChange?: (value: string) => void;
  status: string;
  statusOptions?: readonly IAssignmentStatusOption[];
  onStatusChange?: (value: string) => void;
  deadline: string;
  onDeadlineChange?: (value: string) => void;
  shouldCreateTask?: boolean;
  onShouldCreateTaskChange?: (checked: boolean) => void;
  createTaskExecutorName?: string;
  signature?: IAssignmentSignature;
  onSubmit?: () => void;
  submitDisabled?: boolean;
  submitting?: boolean;
  submitLabel?: string;
  readOnly?: boolean;
}
