export const CURRENCIES = ["RUB", "TJS", "USD"] as const;
export type TCurrency = (typeof CURRENCIES)[number];

export const CURRENCY_LABELS: Record<TCurrency, string> = {
  RUB: "RUB · Рубль",
  TJS: "TJS · Сомони",
  USD: "USD · Доллар США",
};

export interface IHrRules {
  documentFormat: string;
  orderFormat: string;
  probationMonths: number;
  workdayHours: number;
  currency: TCurrency;
  approvalSteps: string[];
}

export const DEFAULT_RULES: IHrRules = {
  documentFormat: "Д-{ГОД}-{001}",
  orderFormat: "ПР-{ГОД}-{001}",
  probationMonths: 3,
  workdayHours: 8,
  currency: "RUB",
  approvalSteps: [],
};

export const YEAR_TOKEN = "{ГОД}";
export const COUNTER_TOKEN = "{001}";
export const FORMAT_MAX = 60;
export const PROBATION_MAX = 24;
export const WORKDAY_MAX = 24;
