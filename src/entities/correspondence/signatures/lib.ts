import type { ICorrespondenceSignature } from "../workflow/model";

type TNonEmpty<T> = [T, ...T[]];

export const hasSignatures = <T extends ICorrespondenceSignature>(
  signatures: T[],
): signatures is TNonEmpty<T> => signatures.length > 0;

interface IPickActiveSignature {
  <T extends ICorrespondenceSignature>(signatures: TNonEmpty<T>): T;
  <T extends ICorrespondenceSignature>(signatures: T[]): T | null;
}

// Актуальная подпись: подписанная, а если нет — последняя неотозванная (или последняя).
export const pickActiveSignature: IPickActiveSignature = <
  T extends ICorrespondenceSignature,
>(
  signatures: T[],
) => {
  if (!Array.isArray(signatures) || signatures.length === 0) return null;
  const signedSigs = signatures.filter((s) => s.status === "signed");
  if (signedSigs.length > 0) {
    return signedSigs[signedSigs.length - 1];
  }
  const activeSigs = signatures.filter((s) => s.status !== "revoked");
  return activeSigs.length > 0
    ? activeSigs[activeSigs.length - 1]
    : signatures[signatures.length - 1];
};

// Нормализация подписей: для каждого подписанта оставляем только 1 актуальную запись (подписанную > ожидающую).
export const normalizeSignatures = (
  signatures: ICorrespondenceSignature[],
): ICorrespondenceSignature[] => {
  if (!Array.isArray(signatures) || signatures.length === 0) return [];
  const userGroups = new Map<string | number, ICorrespondenceSignature[]>();
  signatures.forEach((sig) => {
    const userId = sig.user?.id || sig.user_id || sig.approver?.id || "default";
    const existing = userGroups.get(userId) || [];
    existing.push(sig);
    userGroups.set(userId, existing);
  });

  const result: ICorrespondenceSignature[] = [];
  userGroups.forEach((userSigs) => {
    const active = pickActiveSignature(userSigs);
    if (active) result.push(active);
  });

  return result;
};
