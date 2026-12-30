import { isRecord } from "../common";
import {
  INN_LENGTH,
  ORGANIZATION_FIELDS,
  ORGANIZATION_PAYLOAD_KEYS,
  type IOrganization,
  type IOrganizationHead,
  type IOrganizationList,
  type TOrganizationForm,
  type TOrganizationPayload,
} from "./model";
import type { TRequisiteValues } from "./requisitesContext";

export type TFormChanges = Partial<TOrganizationForm>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INN_PATTERN = new RegExp(`^\\d{${INN_LENGTH}}$`);

const toText = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : "";

const toId = (value: unknown) => {
  const id = Number(toText(value));
  return Number.isInteger(id) && id > 0 ? id : null;
};

/** Список приходит страницей `{ data: { data: [], total } }` либо сразу массивом в `data`. */
export const toOrganizationList = (response: unknown): IOrganizationList => {
  const page = isRecord(response) ? response.data : null;
  const rows = isRecord(page) ? page.data : page;
  const items = (Array.isArray(rows) ? rows : []).flatMap((row: unknown) => {
    const id = isRecord(row) ? toId(row.id) : null;
    return isRecord(row) && id ? [{ id, name: toText(row.name) || `Организация №${id}` }] : [];
  });
  const total = isRecord(page) && typeof page.total === "number" ? page.total : items.length;
  return { items, total };
};

/** `null` — в ответе нет организации. */
export const toOrganization = (response: unknown): IOrganization | null => {
  const body = isRecord(response) && "data" in response ? response.data : response;
  if (!isRecord(body)) return null;
  const id = toId(body.id);
  return id ? { ...body, id } : null;
};

export const toOrganizationForm = (
  organization: IOrganization,
  { head, headPosition }: IOrganizationHead,
): TOrganizationForm => ({
  name: toText(organization.name),
  inn: toText(organization.inn),
  address: toText(organization.address),
  phone: toText(organization.phone),
  email: toText(organization.email),
  head,
  headPosition,
});

/** Поля, которые действительно отличаются от сохранённых, без пробелов по краям. */
export const getChanges = (initial: TOrganizationForm, edits: TFormChanges): TFormChanges => {
  const changes: TFormChanges = {};
  for (const key of [...ORGANIZATION_FIELDS, "head", "headPosition"] as const) {
    const value = edits[key]?.trim();
    if (value !== undefined && value !== initial[key].trim()) changes[key] = value;
  }
  return changes;
};

/** Проверяются только правки: старое значение не мешает менять остальные. */
export const validateChanges = ({ name, inn, email }: TFormChanges): TFormChanges => {
  const errors: TFormChanges = {};
  if (name === "") errors.name = "Укажите название";
  if (inn && !INN_PATTERN.test(inn)) errors.inn = `ИНН — ${INN_LENGTH} цифр`;
  if (email && !EMAIL_PATTERN.test(email)) errors.email = "Проверьте адрес почты";
  return errors;
};

/**
 * Полный объект организации с правками: сервер получает и нетронутые поля,
 * чтобы их не обнулить. Поля, которого не было в ответе, в запросе тоже нет.
 */
export const buildPayload = (
  organization: IOrganization,
  changes: TOrganizationPayload,
): TOrganizationPayload => {
  const payload: TOrganizationPayload = {};
  for (const key of ORGANIZATION_PAYLOAD_KEYS) {
    const value = changes[key] ?? organization[key];
    if (value !== undefined) payload[key] = value;
  }
  return payload;
};

export const toRequisiteValues = (
  organization: IOrganization | null | undefined,
  head: IOrganizationHead,
): TRequisiteValues => ({
  organization: toText(organization?.name),
  inn: toText(organization?.inn),
  address: toText(organization?.address),
  phone: toText(organization?.phone),
  email: toText(organization?.email),
  ...head,
});
