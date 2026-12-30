import type { IHrDocument } from "@entities/hr";
import { toDay } from "../EmployeePage/documentModel";
import type { IDocumentType } from "./catalog";
import {
  DOCUMENT_STATUSES,
  type IDocumentItem,
  type ILocalDocument,
  type TDocumentStatus,
} from "./model";

const LOCAL_PREFIX = "p-";
const SERVER_PREFIX = "s-";

export const getLocalKey = (id: string) => `${LOCAL_PREFIX}${id}`;

/** Что стоит в адресе страницы документа; `null` — ссылка неверна. */
export const parseDocumentKey = (key = ""): { source: "local" | "server"; id: string } | null => {
  if (key.startsWith(LOCAL_PREFIX)) return { source: "local", id: key.slice(LOCAL_PREFIX.length) };
  if (key.startsWith(SERVER_PREFIX)) return { source: "server", id: key.slice(SERVER_PREFIX.length) };
  return null;
};

const normalize = (text?: string | null) =>
  (text ?? "").trim().toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ");

/** Точного списка статусов сервера нет: сводим известные синонимы к своим. */
const SERVER_STATUSES: Partial<Record<string, TDocumentStatus>> = {
  pending: "on_signing",
  annulled: "cancelled",
  canceled: "cancelled",
};

const toStatus = (status: string): TDocumentStatus | null =>
  DOCUMENT_STATUSES.find((item) => item === status) ?? SERVER_STATUSES[status] ?? null;

export const fromLocal = (document: ILocalDocument, types: IDocumentType[]): IDocumentItem => {
  const type = types.find(({ id }) => id === document.typeId);
  return {
    key: getLocalKey(document.id),
    source: "local",
    employeeId: document.employeeId,
    typeId: document.typeId,
    typeName: type?.name ?? document.title,
    categoryId: type?.categoryId ?? "other",
    title: document.title,
    number: document.number,
    format: document.format,
    status: document.status,
    rawStatus: "",
    issuedAt: document.createdAt,
    updatedAt: document.updatedAt,
    expiresAt: document.expiresAt,
    filesCount: document.files.length,
    local: document,
    server: null,
  };
};

type TServerDocument = IHrDocument & { number?: string | number | null; updated_at?: string | null };

export const fromServer = (document: TServerDocument, types: IDocumentType[]): IDocumentItem => {
  const names = [document.type, document.title].map(normalize);
  const type = types.find(({ id, name }) => names.includes(normalize(name)) || id === document.type);
  const status = toStatus(document.status);
  return {
    key: `${SERVER_PREFIX}${document.id}`,
    source: "server",
    employeeId: document.employee_id,
    typeId: type?.id ?? null,
    typeName: type?.name ?? (document.type || "—"),
    categoryId: type?.categoryId ?? "other",
    title: document.title || document.original_name || "Без названия",
    number: document.number ? String(document.number) : "",
    // Сервер хранит документ одним файлом, текста листа A4 у него нет.
    format: "files",
    status,
    rawStatus: status ? "" : (document.status ?? ""),
    issuedAt: document.issued_at,
    updatedAt: document.updated_at || document.issued_at,
    expiresAt: toDay(document.expires_at) || null,
    filesCount: document.original_name ? 1 : 0,
    local: null,
    server: document,
  };
};

/** Обязательные виды, которых у сотрудника нет; аннулированный документ не считается. */
export const findMissingTypes = (items: IDocumentItem[], types: IDocumentType[]): IDocumentType[] => {
  const present = new Set(
    items.filter(({ status }) => status !== "cancelled").map(({ typeId }) => typeId),
  );
  return types.filter(({ id, isRequired }) => isRequired && !present.has(id));
};

export const countByStatus = (items: IDocumentItem[], status: TDocumentStatus) =>
  items.filter((item) => item.status === status).length;

const PLURAL_RULES = new Intl.PluralRules("ru");

/** «1 документ», «2 документа», «5 документов». */
export const formatDocumentsCount = (count: number) => {
  const words: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "документ", few: "документа" };
  return `${count} ${words[PLURAL_RULES.select(count)] ?? "документов"}`;
};

export const formatFileSize = (bytes: number) => {
  const megabytes = bytes / (1024 * 1024);
  if (megabytes >= 1) return `${megabytes.toLocaleString("ru-RU", { maximumFractionDigits: 1 })} МБ`;
  return `${Math.max(1, Math.round(bytes / 1024))} КБ`;
};
