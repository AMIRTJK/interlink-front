import dayjs from "dayjs";
import { DEFAULT_CURRENCY, type IEmployee } from "./model";

export const ALL = "all";

export interface IEmployeesFilters {
  organization: string;
  department: string;
  position: string;
  status: string;
  gender: string;
  age: string;
  tenure: string;
  hiredFrom: string;
  hiredTo: string;
  salaryMin: string;
  salaryMax: string;
  currency: string;
  sort: string;
}

export const EMPTY_EMPLOYEES_FILTERS: IEmployeesFilters = {
  organization: ALL,
  department: ALL,
  position: ALL,
  status: ALL,
  gender: ALL,
  age: ALL,
  tenure: ALL,
  hiredFrom: "",
  hiredTo: "",
  salaryMin: "",
  salaryMax: "",
  currency: ALL,
  sort: "name",
};

/** Диапазон лет: нижняя граница входит, верхняя — нет. */
export interface IYearsRange {
  value: string;
  label: string;
  from: number;
  to: number;
}

export const AGE_RANGES: IYearsRange[] = [
  { value: "0-25", label: "до 25", from: 0, to: 25 },
  { value: "25-35", label: "25–34", from: 25, to: 35 },
  { value: "35-45", label: "35–44", from: 35, to: 45 },
  { value: "45-55", label: "45–54", from: 45, to: 55 },
  { value: "55", label: "55+", from: 55, to: Infinity },
];

export const TENURE_RANGES: IYearsRange[] = [
  { value: "0-1", label: "до 1 года", from: 0, to: 1 },
  { value: "1-3", label: "1–3 года", from: 1, to: 3 },
  { value: "3-5", label: "3–5 лет", from: 3, to: 5 },
  { value: "5-10", label: "5–10 лет", from: 5, to: 10 },
  { value: "10", label: "10+ лет", from: 10, to: Infinity },
];

export const GENDER_OPTIONS = [
  { value: "male", label: "Мужской" },
  { value: "female", label: "Женский" },
];

export const CURRENCY_OPTIONS = [
  { value: "RUB", label: "₽ · Рубль" },
  { value: "TJS", label: "смн · Сомони" },
  { value: "USD", label: "$ · Доллар" },
];

export const SORT_OPTIONS = [
  { value: "name", label: "По имени" },
  { value: "department", label: "По подразделению" },
  { value: "hiredDesc", label: "Сначала новые сотрудники" },
  { value: "hiredAsc", label: "Сначала давно работающие" },
  { value: "salaryDesc", label: "Оклад: сначала больше" },
  { value: "salaryAsc", label: "Оклад: сначала меньше" },
  { value: "ageAsc", label: "Сначала младшие" },
  { value: "ageDesc", label: "Сначала старшие" },
];

/** Полных и неполных лет с даты; `null`, если даты нет или она неверна. */
export const yearsSince = (date: string): number | null => {
  if (!date) return null;
  const parsed = dayjs(date);
  if (!parsed.isValid()) return null;
  const years = dayjs().diff(parsed, "year", true);
  return years < 0 ? null : years;
};

export const findYearsRange = (ranges: IYearsRange[], years: number | null) =>
  years === null ? undefined : ranges.find(({ from, to }) => years >= from && years < to);

const matchesOption = (filter: string, value: string) => filter === ALL || filter === value;

/** Сотрудник может числиться в нескольких отделах — подходит любой из них. */
const matchesDepartment = (filter: string, e: IEmployee) =>
  filter === ALL ||
  String(e.departmentId ?? "") === filter ||
  Boolean(e.raw.departments?.some(({ id }) => String(id) === filter));

const matchesRange = (filter: string, ranges: IYearsRange[], date: string) =>
  filter === ALL || findYearsRange(ranges, yearsSince(date))?.value === filter;

const matchesSalary = (salary: number | null, min: string, max: string) => {
  if (!min && !max) return true;
  if (salary === null) return false;
  return (!min || salary >= Number(min)) && (!max || salary <= Number(max));
};

const matchesPeriod = (date: string, from: string, to: string) => {
  if (!from && !to) return true;
  if (!date) return false;
  const day = dayjs(date).format("YYYY-MM-DD");
  return (!from || day >= from) && (!to || day <= to);
};

const compareName = (a: IEmployee, b: IEmployee) => a.fullName.localeCompare(b.fullName, "ru");

/** Сотрудники без значения всегда в конце, в какую бы сторону ни шла сортировка. */
const compareNumbers = (a: number | null, b: number | null, direction: 1 | -1) => {
  if (a === null || b === null) return Number(a === null) - Number(b === null);
  return (a - b) * direction;
};

const currencyOf = (e: IEmployee) => e.salaryCurrency || DEFAULT_CURRENCY;

/** Суммы в разных валютах не сравнить, поэтому сначала собираем оклады одной валюты вместе. */
const compareSalary = (a: IEmployee, b: IEmployee, direction: 1 | -1) =>
  Number(a.salary === null) - Number(b.salary === null) ||
  currencyOf(a).localeCompare(currencyOf(b)) ||
  compareNumbers(a.salary, b.salary, direction);

const COMPARATORS: Record<string, (a: IEmployee, b: IEmployee) => number> = {
  name: compareName,
  department: (a, b) => a.department.localeCompare(b.department, "ru"),
  hiredDesc: (a, b) => compareNumbers(yearsSince(a.hireDate), yearsSince(b.hireDate), 1),
  hiredAsc: (a, b) => compareNumbers(yearsSince(a.hireDate), yearsSince(b.hireDate), -1),
  salaryDesc: (a, b) => compareSalary(a, b, -1),
  salaryAsc: (a, b) => compareSalary(a, b, 1),
  ageAsc: (a, b) => compareNumbers(yearsSince(a.birthDate), yearsSince(b.birthDate), 1),
  ageDesc: (a, b) => compareNumbers(yearsSince(a.birthDate), yearsSince(b.birthDate), -1),
};

/** Отбор и порядок списка. Считаем на клиенте: сервер знает лишь часть этих полей. */
export const applyEmployeesFilters = (
  employees: IEmployee[],
  filters: IEmployeesFilters,
): IEmployee[] => {
  const compare = COMPARATORS[filters.sort] ?? compareName;
  return employees
    .filter(
      (e) =>
        matchesOption(filters.organization, String(e.organizationId ?? "")) &&
        matchesDepartment(filters.department, e) &&
        matchesOption(filters.position, e.position) &&
        matchesOption(filters.status, e.status) &&
        matchesOption(filters.gender, e.gender) &&
        matchesRange(filters.age, AGE_RANGES, e.birthDate) &&
        matchesRange(filters.tenure, TENURE_RANGES, e.hireDate) &&
        matchesPeriod(e.hireDate, filters.hiredFrom, filters.hiredTo) &&
        matchesOption(filters.currency, currencyOf(e)) &&
        matchesSalary(e.salary, filters.salaryMin, filters.salaryMax),
    )
    .sort((a, b) => compare(a, b) || compareName(a, b));
};

/** Порядок списка отбором не считается: точку на кнопке он не зажигает. */
export const hasActiveFilters = (filters: IEmployeesFilters): boolean =>
  (Object.keys(EMPTY_EMPLOYEES_FILTERS) as (keyof IEmployeesFilters)[]).some(
    (key) => key !== "sort" && filters[key] !== EMPTY_EMPLOYEES_FILTERS[key],
  );

const uniqueOptions = (pairs: [string, string][]) =>
  [...new Map(pairs.filter(([value, label]) => value && label && label !== "—"))]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "ru"));

/** Варианты отбора из самих сотрудников: пустых вариантов в списках не будет. */
export const buildFilterOptions = (employees: IEmployee[]) => ({
  organizations: uniqueOptions(
    employees.map((e) => [String(e.organizationId ?? ""), e.organization]),
  ),
  departments: uniqueOptions(
    employees.flatMap((e): [string, string][] => [
      [String(e.departmentId ?? ""), e.department],
      ...(e.raw.departments ?? []).map(({ id, name }): [string, string] => [String(id), name]),
    ]),
  ),
  positions: uniqueOptions(employees.map((e) => [e.position, e.position])),
});

/** Валюту API пока не отдаёт: без неё отбор по валюте выключен. */
export const hasCurrencies = (employees: IEmployee[]) =>
  employees.some((e) => e.salaryCurrency !== "");

/** Дату приёма API пока не отдаёт; фильтры по ней оживут, как только она появится. */
export const hasHireDates = (employees: IEmployee[]) => employees.some((e) => e.hireDate !== "");
