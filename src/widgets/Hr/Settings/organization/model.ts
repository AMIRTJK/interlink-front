import type { CreateOrganizationDTO } from "@entities/hr";

/** Реквизиты, которые хранит сервер. */
export const ORGANIZATION_FIELDS = ["name", "inn", "address", "phone", "email"] as const;
export type TOrganizationField = (typeof ORGANIZATION_FIELDS)[number];

/** Полный набор полей, который принимает изменение организации. */
export const ORGANIZATION_PAYLOAD_KEYS = [
  "name",
  "short_name",
  "code",
  "inn",
  "phone",
  "email",
  "website",
  "address",
  "meta",
] as const satisfies readonly (keyof CreateOrganizationDTO)[];

/** Значения приходят без гарантий: любого поля в ответе может не быть. */
export type TOrganizationPayload = Partial<Record<keyof CreateOrganizationDTO, unknown>>;

export interface IOrganization extends TOrganizationPayload {
  id: number;
}

export interface IOrganizationList {
  items: { id: number; name: string }[];
  /** Сколько организаций всего; список может прийти не целиком. */
  total: number;
}

/** Руководителя у организации на сервере нет — он живёт в этом браузере. */
export interface IOrganizationHead {
  head: string;
  headPosition: string;
}

export interface IOrganizationSettings {
  /** Последняя выбранная организация: её реквизиты стоят на листе бланка. */
  selectedId: number | null;
  /** Руководители по id организации. */
  heads: Record<string, IOrganizationHead>;
}

export type TOrganizationForm = Record<TOrganizationField, string> & IOrganizationHead;

export const EMPTY_HEAD: IOrganizationHead = { head: "", headPosition: "" };
export const EMPTY_ORGANIZATION_SETTINGS: IOrganizationSettings = { selectedId: null, heads: {} };

export const INN_LENGTH = 9;
export const REQUISITE_MAX = 255;
export const ORGANIZATIONS_PAGE_SIZE = 100;
