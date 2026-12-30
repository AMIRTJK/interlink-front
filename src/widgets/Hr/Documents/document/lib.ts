import dayjs from "dayjs";
import { DOCUMENT_FILE_RULES, type IDocumentContent } from "../model";

export const isSameContent = (a: IDocumentContent | null, b: IDocumentContent | null) =>
  a?.html === b?.html && a?.blankId === b?.blankId && a?.margins === b?.margins;

/** «30.12.2026 14:20» — для хода работы, версий и черновика правок. */
export const formatMoment = (value: string) => {
  const date = dayjs(value);
  return value && date.isValid() ? date.format("DD.MM.YYYY HH:mm") : "—";
};

type TPreviewMime = (typeof DOCUMENT_FILE_RULES.mime)[number];

const MIME_BY_EXTENSION: Partial<Record<string, TPreviewMime>> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

/**
 * Тип, с которым файл можно показать на странице; `null` — только скачать.
 * Браузер и сервер отдают тип не всегда, тогда решает расширение.
 */
export const getPreviewMime = (name: string, mime = ""): TPreviewMime | null =>
  DOCUMENT_FILE_RULES.mime.find((item) => item === mime.toLowerCase()) ??
  MIME_BY_EXTENSION[name.split(".").pop()?.toLowerCase() ?? ""] ??
  null;

const REVOKE_DELAY_MS = 1000;

export const saveBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
};
