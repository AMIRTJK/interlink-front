import dayjs from "dayjs";
import { DEFAULT_CURRENCY, statusMeta, type IEmployee } from "../../model";
import { AGE_RANGES, findYearsRange, type IYearsRange, yearsSince } from "../../filters";
import { REST_COLOR, STATUS_COLORS, type IChartPoint, type TSalaryMode } from "../model";
import type { ITimesheetTotals } from "../demoData";

const SALARY_LIMIT = 10;
/** Отсекает опечатки вида «0201»: иначе между годами выросли бы тысячи точек. */
const MIN_HIRE_YEAR = 1950;
const EMPTY_LABEL = "—";

const byValueDesc = (a: IChartPoint, b: IChartPoint) =>
  b.value - a.value || a.label.localeCompare(b.label, "ru");

const countBy = (
  employees: IEmployee[],
  read: (e: IEmployee) => Pick<IChartPoint, "key" | "label" | "color">,
): IChartPoint[] => {
  const groups = new Map<string, IChartPoint>();
  for (const employee of employees) {
    const group = read(employee);
    groups.set(group.key, { ...group, value: (groups.get(group.key)?.value ?? 0) + 1 });
  }
  return [...groups.values()].sort(byValueDesc);
};

const departmentOf = ({ departmentId, department }: IEmployee) => ({
  key: String(departmentId ?? department),
  label: department === EMPTY_LABEL ? "Без подразделения" : department,
});

export const countStatuses = (employees: IEmployee[]) =>
  countBy(employees, ({ status }) => ({
    key: status || "none",
    label: status ? statusMeta(status).label : "Не указан",
    color: STATUS_COLORS[status] ?? REST_COLOR,
  }));

export const countDepartments = (employees: IEmployee[]) => countBy(employees, departmentOf);

export const countPositions = (employees: IEmployee[]) =>
  countBy(employees, ({ position }) => ({
    key: position,
    label: position === EMPTY_LABEL ? "Не указана" : position,
  }));

const GENDER_LABELS: Record<string, string> = { male: "Мужской", female: "Женский" };

export const countGenders = (employees: IEmployee[]) =>
  countBy(employees, ({ gender }) => {
    const label = GENDER_LABELS[gender];
    return label ? { key: gender, label } : { key: "none", label: "Не указан", color: REST_COLOR };
  });

/** Все диапазоны по порядку, с нулями; пусто, если ни одной даты не известно. */
export const countYears = (dates: string[], ranges: IYearsRange[]): IChartPoint[] => {
  const found = dates.flatMap((date) => findYearsRange(ranges, yearsSince(date)) ?? []);
  if (found.length === 0) return [];
  return ranges.map((range) => ({
    key: range.value,
    label: range.label,
    value: found.filter(({ value }) => value === range.value).length,
  }));
};

export const countAges = (employees: IEmployee[]) =>
  countYears(employees.map((e) => e.birthDate), AGE_RANGES);

export const averageYears = (dates: string[]): number | null => {
  const years = dates.map(yearsSince).filter((value) => value !== null);
  return years.length > 0 ? years.reduce((sum, value) => sum + value, 0) / years.length : null;
};

/** Годы подряд, включая те, когда никого не приняли. */
export const countHireYears = (dates: string[]): IChartPoint[] => {
  const years = dates
    .filter((date) => yearsSince(date) !== null)
    .map((date) => dayjs(date).year())
    .filter((year) => year >= MIN_HIRE_YEAR);
  if (years.length === 0) return [];
  const first = Math.min(...years);
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, index) => {
    const year = first + index;
    return {
      key: String(year),
      label: String(year),
      value: years.filter((item) => item === year).length,
    };
  });
};

const currencyOf = ({ salaryCurrency }: IEmployee) => salaryCurrency || DEFAULT_CURRENCY;

/** Валюты известных окладов, самая частая — первой. */
export const listCurrencies = (employees: IEmployee[]): string[] =>
  countBy(
    employees.filter(({ salary }) => salary !== null),
    (employee) => ({ key: currencyOf(employee), label: currencyOf(employee) }),
  ).map(({ key }) => key);

/** Сотрудники с окладом в одной валюте: разные валюты не складываются и не сравниваются. */
export const withSalaryIn = (employees: IEmployee[], currency: string): IEmployee[] =>
  employees.filter((e) => e.salary !== null && currencyOf(e) === currency);

const listSalaries = (employees: IEmployee[]): IChartPoint[] =>
  employees
    .flatMap(({ id, nameMain, salary }) =>
      salary === null ? [] : [{ key: String(id), label: nameMain, value: Math.max(0, salary) }],
    )
    .sort(byValueDesc);

const averageSalaries = (employees: IEmployee[]): IChartPoint[] => {
  const groups = new Map<string, { label: string; sum: number; weight: number }>();
  for (const employee of employees) {
    if (employee.salary === null) continue;
    const { key, label } = departmentOf(employee);
    const group = groups.get(key);
    groups.set(key, {
      label,
      sum: (group?.sum ?? 0) + Math.max(0, employee.salary),
      weight: (group?.weight ?? 0) + 1,
    });
  }
  return [...groups]
    .map(([key, { label, sum, weight }]) => ({ key, label, value: sum / weight, weight }))
    .sort(byValueDesc);
};

export const getSalaries = (employees: IEmployee[], mode: TSalaryMode): IChartPoint[] => {
  if (mode === "departments") return averageSalaries(employees);
  const salaries = listSalaries(employees);
  if (mode === "top") return salaries.slice(0, SALARY_LIMIT);
  if (mode === "bottom") return salaries.reverse().slice(0, SALARY_LIMIT);
  return salaries;
};

export const averageSalary = (employees: IEmployee[]): number => {
  const salaries = listSalaries(employees);
  return salaries.reduce((sum, { value }) => sum + value, 0) / Math.max(1, salaries.length);
};

export const timesheetPoints = ({ present, vacation, sick }: ITimesheetTotals): IChartPoint[] =>
  present + vacation + sick === 0
    ? []
    : [
        { key: "present", label: "Явка", value: present },
        { key: "vacation", label: "Отпуск", value: vacation },
        { key: "sick", label: "Больничный", value: sick },
      ];
