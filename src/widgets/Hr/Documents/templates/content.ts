import type { IDocumentContent } from "../model";
import {
  CONTEXT_FIELDS,
  FIELD_LABELS,
  findFields,
  replaceFields,
  type ITemplateContext,
} from "./fields";
import { BLANK, EMPTY_LINE, escapeHtml, title } from "./markup";
import { TEMPLATES } from "./texts";

/**
 * Первоначальный текст листа. У вида из справочника настроек шаблона нет:
 * он получает заголовок `name` и чистый лист.
 */
export const buildContent = (
  typeId: string,
  context: ITemplateContext,
  number: string,
  name = "Документ",
): IDocumentContent => {
  const template = TEMPLATES[typeId];
  const values: Partial<Record<string, string>> = { ...context, number };
  return {
    html: template
      ? replaceFields(template, (field) => escapeHtml(values[field] ?? "") || BLANK)
      : title(escapeHtml(name)) + EMPTY_LINE,
    blankId: null,
    margins: "normal",
  };
};

/** Названия сведений, которые нужны этому документу, но не заполнены. */
export const getMissingFields = (typeId: string, context: ITemplateContext): string[] => {
  const used = findFields(TEMPLATES[typeId] ?? "");
  const missing = CONTEXT_FIELDS.filter((field) => used.has(field) && !context[field]);
  return [...new Set(missing.map((field) => FIELD_LABELS[field]))];
};
