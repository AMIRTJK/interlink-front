/** Что подставляется в тексты и как это называется, когда сведений не хватает. */
export const FIELD_LABELS = {
  fullName: "ФИО сотрудника",
  shortName: "ФИО сотрудника",
  position: "Должность",
  department: "Подразделение",
  passport: "Паспорт",
  inn: "ИНН сотрудника",
  address: "Адрес сотрудника",
  hireDate: "Дата приёма",
  salary: "Оклад",
  currency: "Валюта оклада",
  supervisor: "Руководитель сотрудника",
  organization: "Организация",
  organizationInn: "ИНН организации",
  organizationAddress: "Адрес организации",
  organizationPhone: "Телефон организации",
  organizationEmail: "Почта организации",
  head: "Руководитель организации",
  headShort: "Руководитель организации",
  headPosition: "Должность руководителя организации",
  today: "Текущая дата",
} as const;

export type TContextField = keyof typeof FIELD_LABELS;
export type TField = TContextField | "number";

/** Пустая строка — сведений нет, на их месте в тексте останется пропуск. */
export type ITemplateContext = Record<TContextField, string>;

export const CONTEXT_FIELDS = Object.keys(FIELD_LABELS) as TContextField[];

/** Метка поля в тексте шаблона. */
const FIELD_TOKEN = /\{\{(\w+)\}\}/g;

export const F = Object.fromEntries(
  [...CONTEXT_FIELDS, "number"].map((field) => [field, `{{${field}}}`]),
) as Record<TField, string>;

export const findFields = (html: string): Set<string> =>
  new Set([...html.matchAll(FIELD_TOKEN)].map(([, field = ""]) => field));

/** Один проход: метка внутри подставленного значения останется обычным текстом. */
export const replaceFields = (html: string, getValue: (field: string) => string) =>
  html.replace(FIELD_TOKEN, (_token, field: string) => getValue(field));
