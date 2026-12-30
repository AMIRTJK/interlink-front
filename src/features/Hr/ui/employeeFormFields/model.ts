import type { IEmployeeFormValues, TEmployeeFormChange } from "../../formValues";
import type { ISegOption } from "../inputs";

export interface ISectionProps {
  values: IEmployeeFormValues;
  errors: Record<string, string>;
  onChange: TEmployeeFormChange;
}

export const BIO_MAX_LENGTH = 5000;

const GENDER_ACTIVE_CLASS =
  "bg-th-accent-100 text-th-accent-700 border-transparent dark:bg-th-accent-950 dark:text-th-accent-300";

export const GENDER_SEG: ISegOption[] = [
  { value: "male", label: "Мужской", activeClass: GENDER_ACTIVE_CLASS },
  { value: "female", label: "Женский", activeClass: GENDER_ACTIVE_CLASS },
];

const PENDING_STATUS_HINT = "Ждёт бэкенд: сервер пока может не принять этот статус";

const STATUS_SEG: ISegOption[] = [
  { value: "active", label: "Активен", showCheck: true, activeClass: "bg-emerald-100 text-emerald-700 border-transparent ring-2 ring-offset-1 ring-emerald-400/50 dark:bg-emerald-950 dark:text-emerald-300" },
  { value: "vacation", label: "В отпуске", activeClass: "bg-red-100 text-red-700 border-transparent ring-2 ring-offset-1 ring-red-400/50 dark:bg-red-950 dark:text-red-300" },
  { value: "business_trip", label: "В командировке", activeClass: "bg-amber-100 text-amber-700 border-transparent ring-2 ring-offset-1 ring-amber-400/50 dark:bg-amber-950 dark:text-amber-300" },
  { value: "remote", label: "Удалённо", disabledHint: PENDING_STATUS_HINT, activeClass: "bg-sky-100 text-sky-700 border-transparent ring-2 ring-offset-1 ring-sky-400/50 dark:bg-sky-950 dark:text-sky-300" },
  { value: "probation", label: "Испытательный срок", disabledHint: PENDING_STATUS_HINT, activeClass: "bg-violet-100 text-violet-700 border-transparent ring-2 ring-offset-1 ring-violet-400/50 dark:bg-violet-950 dark:text-violet-300" },
];

/** Статус, который сервер уже прислал для этого сотрудника, он знает — его можно вернуть. */
export const getStatusOptions = (savedStatus?: string): ISegOption[] =>
  STATUS_SEG.map((option) =>
    option.value === savedStatus ? { ...option, disabledHint: undefined } : option,
  );

const CURRENCY_OPTIONS = [
  { value: "RUB", label: "RUB — рубль" },
  { value: "TJS", label: "TJS — сомони" },
  { value: "USD", label: "USD — доллар" },
];

/** Незнакомую валюту с сервера показываем как есть, чтобы поле не казалось пустым. */
export const getCurrencyOptions = (current?: string) =>
  !current || CURRENCY_OPTIONS.some(({ value }) => value === current)
    ? CURRENCY_OPTIONS
    : [...CURRENCY_OPTIONS, { value: current, label: current }];
