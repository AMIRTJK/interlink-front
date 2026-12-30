import type { IHrOption } from "../../common";
import {
  AGE_RANGES,
  ALL,
  buildFilterOptions,
  CURRENCY_OPTIONS,
  EMPTY_EMPLOYEES_FILTERS,
  GENDER_OPTIONS,
  type IEmployeesFilters,
  SORT_OPTIONS,
  TENURE_RANGES,
} from "../filters";
import { type IEmployee, STATUS_META } from "../model";

const ALL_OPTION: IHrOption = { value: ALL, label: "Все" };
const UNAVAILABLE_LABEL = "Недоступно";
const RANGE_ERROR = "«От» больше, чем «до»";

const withAll = (options: { value: string; label: string }[]): IHrOption[] => [
  ALL_OPTION,
  ...options.map(({ value, label }) => ({ value, label })),
];

export const STATUS_SELECT_OPTIONS = withAll(
  Object.entries(STATUS_META).map(([value, { label }]) => ({ value, label })),
);
export const GENDER_SELECT_OPTIONS = withAll(GENDER_OPTIONS);
export const AGE_SELECT_OPTIONS = withAll(AGE_RANGES);
export const TENURE_SELECT_OPTIONS = withAll(TENURE_RANGES);
export const CURRENCY_SELECT_OPTIONS = withAll(CURRENCY_OPTIONS);

const HIRE_SORTS = ["hiredDesc", "hiredAsc"];

/**
 * Без дат приёма сортировка по ним ничего не меняет — не предлагаем её. Уже выбранную
 * (из адреса, пока сотрудники грузятся) оставляем: иначе Select показал бы её сырой ключ.
 */
export const getSortOptions = (isHireDateMissing: boolean, current: string): IHrOption[] =>
  SORT_OPTIONS.filter(
    ({ value }) => !isHireDateMissing || value === current || !HIRE_SORTS.includes(value),
  );

/** Значение из адреса могло исчезнуть из списка: без варианта Select показал бы сырой id. */
const withCurrent = (options: IHrOption[], value: string, label: string): IHrOption[] =>
  options.some((option) => option.value === value) ? options : [...options, { value, label }];

const getDepartments = (employees: IEmployee[], organization: string) =>
  buildFilterOptions(
    organization === ALL
      ? employees
      : employees.filter((e) => String(e.organizationId ?? "") === organization),
  ).departments;

export const buildStructureOptions = (
  employees: IEmployee[],
  { organization, department, position }: IEmployeesFilters,
) => {
  const all = buildFilterOptions(employees);
  const departmentLabel = all.departments.find(({ value }) => value === department)?.label;
  return {
    organizations: withCurrent(withAll(all.organizations), organization, UNAVAILABLE_LABEL),
    departments: withCurrent(
      withAll(getDepartments(employees, organization)),
      department,
      departmentLabel ?? UNAVAILABLE_LABEL,
    ),
    positions: withCurrent(withAll(all.positions), position, position),
  };
};

/** Отдел другой организации дал бы заведомо пустой список — сбрасываем его. */
export const changeOrganization = (
  employees: IEmployee[],
  organization: string,
  department: string,
): Partial<IEmployeesFilters> => {
  const isAvailable = getDepartments(employees, organization).some(
    ({ value }) => value === department,
  );
  return { organization, department: isAvailable ? department : ALL };
};

export const withoutHireFilters = (filters: IEmployeesFilters): IEmployeesFilters => ({
  ...filters,
  tenure: ALL,
  hiredFrom: "",
  hiredTo: "",
  sort: HIRE_SORTS.includes(filters.sort) ? EMPTY_EMPLOYEES_FILTERS.sort : filters.sort,
});

export const withoutCurrency = (filters: IEmployeesFilters): IEmployeesFilters => ({
  ...filters,
  currency: ALL,
});

export const getFilterErrors = (filters: IEmployeesFilters) => {
  const { hiredFrom, hiredTo, salaryMin, salaryMax } = filters;
  return {
    hired: hiredFrom && hiredTo && hiredFrom > hiredTo ? RANGE_ERROR : "",
    salary: salaryMin && salaryMax && Number(salaryMin) > Number(salaryMax) ? RANGE_ERROR : "",
  };
};

/** Сумма без пробелов из буфера обмена; `null` — ввод не похож на число. */
export const parseSalaryInput = (value: string): string | null => {
  const text = value.replace(/\s/g, "").replace(",", ".");
  return /^(\d+\.?\d*)?$/.test(text) ? text : null;
};
