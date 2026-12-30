import { ORDER_TYPES } from "../../Orders/model";

export const DICTIONARY_IDS = [
  "departments",
  "positions",
  "documentTypes",
  "orderTypes",
  "timesheetCodes",
] as const;
export type TDictionaryId = (typeof DICTIONARY_IDS)[number];

export const DICTIONARY_LABELS: Record<TDictionaryId, string> = {
  departments: "Подразделения",
  positions: "Должности",
  documentTypes: "Типы документов",
  orderTypes: "Типы приказов",
  timesheetCodes: "Коды табеля",
};

export interface IDictionaryItem {
  id: string;
  name: string;
  /** Только у кодов табеля. */
  code: string;
}

export type TDictionaries = Record<TDictionaryId, IDictionaryItem[]>;

export const DICTIONARY_NAME_MAX = 200;
export const DICTIONARY_CODE_MAX = 10;

export const createDefaultDictionaries = (): TDictionaries => ({
  departments: [],
  positions: [],
  documentTypes: [],
  orderTypes: ORDER_TYPES.map((name, index) => ({ id: `order-type-${index}`, name, code: "" })),
  timesheetCodes: [],
});
