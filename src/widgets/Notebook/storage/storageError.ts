import { STORAGE_ERROR_TEXTS } from "../texts";

export type TStorageErrorKind = keyof typeof STORAGE_ERROR_TEXTS;

export class StorageError extends Error {
  readonly kind: TStorageErrorKind;

  constructor(kind: TStorageErrorKind) {
    super(STORAGE_ERROR_TEXTS[kind]);
    this.name = "StorageError";
    this.kind = kind;
  }
}

const UNAVAILABLE_NAMES = new Set(["SecurityError", "InvalidStateError", "ReferenceError", "TypeError"]);

export const toStorageError = (error: unknown): StorageError => {
  if (error instanceof StorageError) return error;
  console.error("Хранилище блокнота:", error);
  const name = error instanceof Error || error instanceof DOMException ? error.name : "";
  if (name === "QuotaExceededError") return new StorageError("quota");
  return new StorageError(UNAVAILABLE_NAMES.has(name) ? "unavailable" : "unknown");
};
