import {
  IApprovalVersionSummary,
  type ICorrespondenceApproval,
  type ICorrespondencePerson,
  type ICorrespondenceSignature,
  resolveApprovalVersionId,
  resolveApprovalVersionLabel,
} from "@entities/correspondence";
import type { Approver, FinalSigner, RecipientOption } from "../../types";

// Инициалы как их показывает интерфейс: первые буквы первых двух слов ФИО.
export const initialsOf = (fullName: string): string =>
  fullName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

export const recipientFromUser = (user: ICorrespondencePerson): RecipientOption => ({
  id: String(user.id),
  name: user.full_name,
  org: user.position || user.department || "Сотрудник",
  initials: initialsOf(user.full_name),
  color: "bg-blue-100 text-blue-700 dark:bg-blue-900/35 dark:text-blue-400",
});

// Отправитель исходного письма при «Ответить». ФИО здесь приходит из navigate
// state и может содержать двойные пробелы, поэтому режем по любому пробелу.
export const recipientFromComposeCreator = (creator: {
  id?: string | number;
  full_name?: string;
  position?: string;
  department?: string;
}): RecipientOption => ({
  id: String(creator.id),
  name: creator.full_name || "",
  org: creator.position || creator.department || "Сотрудник",
  initials: (creator.full_name || "")
    .split(/\s+/)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase(),
  color: "bg-blue-100 text-blue-700 dark:bg-blue-900/35 dark:text-blue-400",
});

// Согласующий из записи согласования сохранённого письма.
export const approverFromApproval = (
  a: ICorrespondenceApproval,
  summary?: IApprovalVersionSummary | null,
): Approver => {
  const userData = a.approver || a.user;

  return {
    id: String(userData?.id),
    approvalRecordId: String(a.id),
    isInvited: true,
    name: userData?.full_name || "Неизвестно",
    role: userData?.position || "Сотрудник",
    initials: userData?.full_name ? initialsOf(userData.full_name) : "",
    color: "bg-slate-100 text-slate-700",
    approved: a.status === "approved",
    approving: false,
    comment: a.note || "",
    showCommentInput: false,
    dsApplied: a.status === "approved",
    dsLoading: false,
    status: a.status,
    note: a.note || null,
    decided_at: a.decided_at || a.signed_at || a.updated_at || null,
    versionId: resolveApprovalVersionId(a, summary),
    versionLabel: resolveApprovalVersionLabel(a, summary),
    certSerial: a.cert_serial || a.certificate_serial || null,
    validUntil: a.cert_valid_until || a.valid_until || null,
  };
};

// Согласующий из маршрута согласования (workflow) — комментарий там не приходит.
export const approverFromWorkflow = (
  wfA: ICorrespondenceApproval,
  user: ICorrespondencePerson,
  summary?: IApprovalVersionSummary | null,
): Approver => ({
  id: String(user.id),
  approvalRecordId: String(wfA.id),
  isInvited: true,
  name: user.full_name,
  role: user.position || "Сотрудник",
  initials: initialsOf(user.full_name),
  color: "bg-slate-100 text-slate-700",
  approved: wfA.status === "approved",
  approving: false,
  comment: "",
  showCommentInput: false,
  dsApplied: wfA.status === "approved",
  dsLoading: false,
  decided_at: wfA.decided_at || wfA.signed_at || wfA.updated_at || null,
  versionId: resolveApprovalVersionId(wfA, summary),
  versionLabel: resolveApprovalVersionLabel(wfA, summary),
  certSerial: wfA.cert_serial || wfA.certificate_serial || null,
  validUntil: wfA.cert_valid_until || wfA.valid_until || null,
});

// Подписант передаётся отдельно: в маршруте согласования он может не прийти,
// и его наличие проверяет вызывающий код.
export const finalSignerFromSignature = (
  s: ICorrespondenceSignature,
  user: ICorrespondencePerson,
): FinalSigner => ({
  id: String(user.id),
  isInvited: true,
  name: user.full_name,
  role: user.position || "Сотрудник",
  initials: initialsOf(user.full_name),
  color: "bg-purple-100 text-purple-700 dark:bg-purple-900/35 dark:text-purple-400",
  dsApplied: s.status === "signed",
  dsDeclined: s.status === "declined",
  declineReason: s.decline_reason || s.reason,
  dsLoading: false,
  signedAt: s.signed_at || (s.status === "signed" ? s.updated_at : null) || null,
  certSerial: s.cert_serial || s.certificate_serial || null,
  validUntil: s.cert_valid_until || s.valid_until || null,
});

// Подписывающего ещё не приглашали — по умолчанию им считается автор документа.
export const finalSignerFromCreator = (creator: ICorrespondencePerson): FinalSigner => ({
  id: String(creator.id),
  isInvited: false,
  name: creator.full_name,
  role: creator.position || "Автор документа",
  initials: initialsOf(creator.full_name),
  color: "bg-purple-100 text-purple-700 dark:bg-purple-900/35 dark:text-purple-400",
  dsApplied: false,
  dsLoading: false,
});
