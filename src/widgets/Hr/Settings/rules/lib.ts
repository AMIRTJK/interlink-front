import dayjs from "dayjs";
import {
  COUNTER_TOKEN,
  PROBATION_MAX,
  WORKDAY_MAX,
  YEAR_TOKEN,
  type IHrRules,
  type TCurrency,
} from "./model";

/** Поля формы: числа и этапы остаются текстом, пока их вводят. */
export interface IRulesForm {
  documentFormat: string;
  orderFormat: string;
  probationMonths: string;
  workdayHours: string;
  currency: TCurrency;
  approvalSteps: string;
}

export type TRulesErrors = Partial<Record<keyof IRulesForm, string>>;

export const toForm = (rules: IHrRules): IRulesForm => ({
  ...rules,
  probationMonths: String(rules.probationMonths),
  workdayHours: String(rules.workdayHours).replace(".", ","),
  approvalSteps: rules.approvalSteps.join("\n"),
});

export const splitSteps = (text: string) =>
  text
    .split("\n")
    .map((step) => step.trim())
    .filter(Boolean);

const toNumber = (text: string) => (text.trim() ? Number(text.trim().replace(",", ".")) : NaN);

export const toRules = (form: IRulesForm): IHrRules => ({
  documentFormat: form.documentFormat.trim(),
  orderFormat: form.orderFormat.trim(),
  probationMonths: toNumber(form.probationMonths),
  workdayHours: toNumber(form.workdayHours),
  currency: form.currency,
  approvalSteps: splitSteps(form.approvalSteps),
});

const validateFormat = (format: string) => {
  const counters = format.split(COUNTER_TOKEN).length - 1;
  if (counters === 0) return `Добавьте обязательный ${COUNTER_TOKEN}`;
  if (counters > 1) return `${COUNTER_TOKEN} должен быть один`;
  const rest = format.replaceAll(COUNTER_TOKEN, "").replaceAll(YEAR_TOKEN, "");
  return /[{}]/.test(rest) ? `Поддерживаются только ${YEAR_TOKEN} и ${COUNTER_TOKEN}` : undefined;
};

export const validateRules = (form: IRulesForm): TRulesErrors => {
  const { probationMonths, workdayHours } = toRules(form);
  const isProbationValid =
    Number.isInteger(probationMonths) && probationMonths >= 0 && probationMonths <= PROBATION_MAX;
  const isWorkdayValid = workdayHours >= 1 && workdayHours <= WORKDAY_MAX;
  return {
    documentFormat: validateFormat(form.documentFormat),
    orderFormat: validateFormat(form.orderFormat),
    probationMonths: isProbationValid ? undefined : `Целое число от 0 до ${PROBATION_MAX}`,
    workdayHours: isWorkdayValid ? undefined : `Число от 1 до ${WORKDAY_MAX}`,
  };
};

export const buildSampleNumber = (format: string) =>
  format
    .trim()
    .replaceAll(YEAR_TOKEN, String(dayjs().year()))
    .replaceAll(COUNTER_TOKEN, "001");
