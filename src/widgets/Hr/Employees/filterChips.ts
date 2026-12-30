import dayjs from "dayjs";
import {
  AGE_RANGES,
  ALL,
  buildFilterOptions,
  CURRENCY_OPTIONS,
  EMPTY_EMPLOYEES_FILTERS,
  GENDER_OPTIONS,
  type IEmployeesFilters,
  TENURE_RANGES,
} from "./filters";
import { type IEmployee, STATUS_META } from "./model";

export interface IFilterChip {
  key: string;
  title: string;
  /** Пусто, пока список сотрудников не загружен: назвать id ещё нечем. */
  value: string;
  /** Что вернуть в исходное состояние, чтобы снять только этот отбор. */
  reset: Partial<IEmployeesFilters>;
}

const UNAVAILABLE_LABEL = "Недоступно";

const findLabel = (options: { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? UNAVAILABLE_LABEL;

const formatDate = (date: string) => dayjs(date).format("DD.MM.YYYY");
const formatAmount = (amount: string) => Number(amount).toLocaleString("ru-RU");

const formatRange = (
  from: string,
  to: string,
  [fromWord, toWord]: [string, string],
  format: (value: string) => string,
) =>
  [from && `${fromWord} ${format(from)}`, to && `${toWord} ${format(to)}`]
    .filter(Boolean)
    .join(" ");

export const buildFilterChips = (
  employees: IEmployee[],
  filters: IEmployeesFilters,
): IFilterChip[] => {
  const { organizations, departments } = buildFilterOptions(employees);
  const nameById = (options: { value: string; label: string }[], id: string) =>
    employees.length > 0 ? findLabel(options, id) : "";

  const chips: (IFilterChip | false)[] = [
    filters.organization !== ALL && {
      key: "organization",
      title: "Организация",
      value: nameById(organizations, filters.organization),
      reset: { organization: ALL },
    },
    filters.department !== ALL && {
      key: "department",
      title: "Отдел",
      value: nameById(departments, filters.department),
      reset: { department: ALL },
    },
    filters.position !== ALL && {
      key: "position",
      title: "Должность",
      value: filters.position,
      reset: { position: ALL },
    },
    filters.status !== ALL && {
      key: "status",
      title: "Статус",
      value: STATUS_META[filters.status]?.label ?? UNAVAILABLE_LABEL,
      reset: { status: ALL },
    },
    filters.gender !== ALL && {
      key: "gender",
      title: "Пол",
      value: findLabel(GENDER_OPTIONS, filters.gender),
      reset: { gender: ALL },
    },
    filters.age !== ALL && {
      key: "age",
      title: "Возраст",
      value: findLabel(AGE_RANGES, filters.age),
      reset: { age: ALL },
    },
    filters.tenure !== ALL && {
      key: "tenure",
      title: "Стаж",
      value: findLabel(TENURE_RANGES, filters.tenure),
      reset: { tenure: ALL },
    },
    (filters.hiredFrom !== "" || filters.hiredTo !== "") && {
      key: "hired",
      title: "Принят",
      value: formatRange(filters.hiredFrom, filters.hiredTo, ["с", "по"], formatDate),
      reset: { hiredFrom: "", hiredTo: "" },
    },
    (filters.salaryMin !== "" || filters.salaryMax !== "") && {
      key: "salary",
      title: "Оклад",
      value: formatRange(filters.salaryMin, filters.salaryMax, ["от", "до"], formatAmount),
      reset: { salaryMin: "", salaryMax: "" },
    },
    filters.currency !== ALL && {
      key: "currency",
      title: "Валюта",
      value: findLabel(CURRENCY_OPTIONS, filters.currency),
      reset: { currency: ALL },
    },
  ];
  return chips.filter((chip) => chip !== false);
};

/** Порядок списка — не отбор, поэтому сброс его сохраняет. */
export const resetKeepingSort = ({ sort }: IEmployeesFilters): IEmployeesFilters => ({
  ...EMPTY_EMPLOYEES_FILTERS,
  sort,
});
