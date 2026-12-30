import dayjs from "dayjs";
import type { IEmployee } from "../../model";
import { TENURE_RANGES, yearsSince } from "../../filters";
import type { IChartPoint } from "../model";
import type { ITimesheetTotals } from "../demoData";
import { averageYears, countAges, countDepartments, countYears } from "./aggregates";
import { formatShare, formatYears, monthTitle, shareOf } from "./format";

export interface IMetric {
  key: string;
  label: string;
  value: string;
  hint: string;
  /** Заполнение цветной полоски: 0…1. */
  ratio: number;
  isDemo?: boolean;
}

/** Годы, при которых полоска показателя заполнена целиком. */
const FULL_TENURE_YEARS = 10;
const FULL_AGE_YEARS = 65;

interface ISummaryInput {
  employees: IEmployee[];
  hireDates: string[];
  isHireDemo: boolean;
  timesheet: ITimesheetTotals;
}

const countActive = (employees: IEmployee[]) =>
  employees.filter(({ status }) => status === "active").length;

/** Календарный год, а не последние 12 месяцев; дата в будущем — ещё не приём. */
const isHiredThisYear = (date: string) =>
  yearsSince(date) !== null && dayjs(date).year() === dayjs().year();

export const buildMetrics = ({
  employees,
  hireDates,
  isHireDemo,
  timesheet,
}: ISummaryInput): IMetric[] => {
  const total = employees.length;
  const active = countActive(employees);
  const hired = hireDates.filter(isHiredThisYear).length;
  const tenure = averageYears(hireDates);
  const birthDates = employees.map((e) => e.birthDate);
  const withBirthDate = birthDates.filter((date) => yearsSince(date) !== null).length;
  const age = averageYears(birthDates);
  const days = timesheet.present + timesheet.vacation + timesheet.sick;

  return [
    {
      key: "total",
      label: "Всего сотрудников",
      value: total.toLocaleString("ru-RU"),
      hint: "В выбранной группе",
      ratio: total > 0 ? 1 : 0,
    },
    {
      key: "active",
      label: "Активны",
      value: active.toLocaleString("ru-RU"),
      hint: `${formatShare(active, total)} команды`,
      ratio: shareOf(active, total),
    },
    {
      key: "hired",
      label: `Приняты в ${dayjs().year()} году`,
      value: hireDates.length > 0 ? hired.toLocaleString("ru-RU") : "—",
      hint: `${formatShare(hired, total)} команды`,
      ratio: shareOf(hired, total),
      isDemo: isHireDemo,
    },
    {
      key: "tenure",
      label: "Средний стаж, лет",
      value: formatYears(tenure),
      hint: "С даты приёма",
      ratio: Math.min(1, (tenure ?? 0) / FULL_TENURE_YEARS),
      isDemo: isHireDemo,
    },
    {
      key: "age",
      label: "Средний возраст, лет",
      value: formatYears(age),
      hint: `По датам рождения: ${withBirthDate}`,
      ratio: Math.min(1, (age ?? 0) / FULL_AGE_YEARS),
    },
    {
      key: "attendance",
      label: "Явка за месяц",
      value: days > 0 ? formatShare(timesheet.present, days) : "—",
      hint: `Табель · ${monthTitle()}`,
      ratio: shareOf(timesheet.present, days),
      isDemo: true,
    },
  ];
};

const findLargest = (points: IChartPoint[]): IChartPoint | null =>
  points.reduce<IChartPoint | null>(
    (top, point) => (point.value > (top?.value ?? 0) ? point : top),
    null,
  );

/** Выводы только из настоящих данных: демо-стаж сюда не попадает. */
export const buildFacts = ({ employees, hireDates, isHireDemo }: ISummaryInput): string[] => {
  const total = employees.length;
  const department = findLargest(
    countDepartments(employees.filter(({ departmentId }) => departmentId !== null)),
  );
  const age = findLargest(countAges(employees));
  const tenure = isHireDemo ? null : findLargest(countYears(hireDates, TENURE_RANGES));

  return [
    department && `Крупнейшее подразделение — ${department.label}: ${department.value} из ${total}`,
    `Активны ${formatShare(countActive(employees), total)} команды`,
    age && `Чаще всего возраст: ${age.label} (${age.value})`,
    tenure && `Чаще всего стаж: ${tenure.label} (${tenure.value})`,
  ].filter((fact) => fact !== null);
};
