import {
  normalizeSignatures,
  type ICorrespondenceApproval,
  type ICorrespondencePerson,
  type ICorrespondenceSignature,
} from "@entities/correspondence";
import { getInitials } from "@shared/lib";
import { INITIALS_OPTIONS } from "../model";
import { PreviewApprover, GRADIENTS } from "./incomingPreviewModalModel";

export const getShortName = (fullName: string): string => {
  if (!fullName) return "";
  const [surname, firstName] = fullName.trim().split(/\s+/);
  if (surname && firstName) {
    return `${firstName.charAt(0)}. ${surname}`;
  }
  return fullName;
};

export const getCertSnippet = (initials: string): string => {
  const hex = initials
    .split("")
    .map((c) => c.charCodeAt(0).toString(16).toUpperCase())
    .join("");
  return `SN: ${hex}A3F9...C12D`;
};

export const buildPreviewApproversList = (
  signatures: ICorrespondenceSignature[] = [],
  approvals: ICorrespondenceApproval[] = []
): PreviewApprover[] => {
  const list: PreviewApprover[] = [];
  const normalizedSignatures = normalizeSignatures(signatures || []);

  normalizedSignatures.forEach((sig, idx) => {
    const user: Partial<ICorrespondencePerson> = sig.user || sig.approver || {};
    const name = user.full_name || "Неизвестно";
    const initials = getInitials(name, INITIALS_OPTIONS);
    const isSigned = sig.status === "signed";
    let signedDateStr = "";
    if (isSigned) {
      const dateVal = sig.signed_at || sig.updated_at;
      if (dateVal) {
        const d = new Date(dateVal);
        const pad = (n: number) => String(n).padStart(2, "0");
        signedDateStr = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      }
    }

    list.push({
      id: `sig-${sig.id ?? user.id ?? idx}`,
      name,
      shortName: getShortName(name),
      initials,
      gradient: GRADIENTS[idx % GRADIENTS.length] ?? GRADIENTS[0],
      role: "Подписывающий",
      signed: isSigned,
      date: signedDateStr,
      cert: getCertSnippet(initials),
    });
  });

  (approvals || []).forEach((app, idx) => {
    const user: Partial<ICorrespondencePerson> = app.approver || app.user || {};
    const name = user.full_name || "Неизвестно";
    const initials = getInitials(name, INITIALS_OPTIONS);
    const isSigned = app.status === "approved";
    let signedDateStr = "";
    if (isSigned) {
      const dateVal = app.signed_at || app.updated_at;
      if (dateVal) {
        const d = new Date(dateVal);
        const pad = (n: number) => String(n).padStart(2, "0");
        signedDateStr = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      }
    }

    list.push({
      id: `app-${app.id ?? user.id ?? idx}`,
      name,
      shortName: getShortName(name),
      initials,
      gradient:
        GRADIENTS[(idx + (signatures?.length || 0)) % GRADIENTS.length] ??
        GRADIENTS[0],
      role: "Согласующий",
      signed: isSigned,
      date: signedDateStr,
      cert: getCertSnippet(initials),
    });
  });

  return list;
};
