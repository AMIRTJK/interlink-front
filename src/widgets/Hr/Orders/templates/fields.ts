import {
  CONTEXT_FIELDS,
  F,
  FIELD_LABELS,
  type ITemplateContext,
} from "../../Documents/templates/fields";

const ORDER_FIELD_LABELS = {
  title: "Наименование приказа",
  orderDate: "Дата приказа",
  basis: "Основание",
} as const;

type TOrderField = keyof typeof ORDER_FIELD_LABELS;

/** Сведения для текста приказа; `orderDate` — в виде ДД.ММ.ГГГГ, пустая строка — сведений нет. */
export interface IOrderContext extends ITemplateContext, Record<TOrderField, string> {}

export const LABELS = { ...FIELD_LABELS, ...ORDER_FIELD_LABELS };

export const ORDER_CONTEXT_FIELDS: readonly (keyof typeof LABELS)[] = [
  ...CONTEXT_FIELDS,
  "title",
  "orderDate",
  "basis",
];

/** Метки «Документов» и собственные метки приказа. */
export const O = {
  ...F,
  title: "{{title}}",
  orderDate: "{{orderDate}}",
  basis: "{{basis}}",
};
