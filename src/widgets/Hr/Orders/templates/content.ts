import { findFields, replaceFields } from "../../Documents/templates/fields";
import { BLANK, DATE_BLANK, escapeHtml } from "../../Documents/templates/markup";
import type { IOrderType } from "../catalog";
import { LABELS, ORDER_CONTEXT_FIELDS, type IOrderContext } from "./fields";
import { COMMON_ORDER_TEXT, ORDER_TEXTS } from "./texts";

const getTemplate = (typeId: string) => ORDER_TEXTS[typeId] ?? COMMON_ORDER_TEXT;

const DATE_FIELDS = new Set(["orderDate", "hireDate"]);

/** Основание вводят в несколько строк, и на листе они должны остаться строками. */
const toHtml = (value: string) => escapeHtml(value).replace(/\r\n|\r|\n/g, "<br>");

/** Первоначальный текст приказа; неизвестные порталу сведения остаются пропусками. */
export const buildOrderContent = (
  type: IOrderType,
  context: IOrderContext,
  number: string,
): string => {
  const values: Partial<Record<string, string>> = {
    ...context,
    // Знак номера уже стоит в тексте, а формат номера в настройках может его содержать.
    number: number.replace(/^\s*№\s*/, "").trim(),
  };
  return replaceFields(
    getTemplate(type.id),
    (field) => toHtml(values[field] ?? "") || (DATE_FIELDS.has(field) ? DATE_BLANK : BLANK),
  );
};

/** Названия сведений, которые нужны приказу этого вида, но не заполнены. */
export const getMissingOrderFields = (typeId: string, context: IOrderContext): string[] => {
  const used = findFields(getTemplate(typeId));
  const missing = ORDER_CONTEXT_FIELDS.filter((field) => used.has(field) && !context[field].trim());
  return [...new Set(missing.map((field) => LABELS[field]))];
};
