import dayjs from "dayjs";
import type { IHrOption } from "../../../common";
import { type IEmployee, statusMeta } from "../../model";
import { ALL, type IEmployeesFilters } from "../../filters";

const ALL_OPTION: IHrOption = { value: ALL, label: "Все" };

/** Значение из фильтров списка могло выпасть из вариантов — тогда оно видно явно. */
export const withAll = (options: IHrOption[], value: string): IHrOption[] => {
  const isKnown = value === ALL || options.some((option) => option.value === value);
  return [ALL_OPTION, ...options, ...(isKnown ? [] : [{ value, label: "Нет в списке" }])];
};

export const buildStatusOptions = (employees: IEmployee[]): IHrOption[] =>
  [...new Set(employees.map(({ status }) => status))]
    .filter(Boolean)
    .map((status) => ({ value: status, label: statusMeta(status).label }));

const YEAR_START = "-01-01";
const YEAR_END = "-12-31";

export const buildHireYearOptions = (employees: IEmployee[]): IHrOption[] =>
  [
    ...new Set(
      employees.flatMap(({ hireDate }) => (hireDate ? [dayjs(hireDate).format("YYYY")] : [])),
    ),
  ]
    .sort()
    .reverse()
    .map((year) => ({ value: year, label: year }));

export const yearToPeriod = (year: string): Pick<IEmployeesFilters, "hiredFrom" | "hiredTo"> =>
  year === ALL
    ? { hiredFrom: "", hiredTo: "" }
    : { hiredFrom: `${year}${YEAR_START}`, hiredTo: `${year}${YEAR_END}` };

/** Значение списка «Год приёма»; произвольный период из фильтров списка — не год. */
export const periodToYear = ({ hiredFrom, hiredTo }: IEmployeesFilters): string => {
  if (!hiredFrom && !hiredTo) return ALL;
  const year = hiredFrom.slice(0, 4);
  const isYear = hiredFrom === `${year}${YEAR_START}` && hiredTo === `${year}${YEAR_END}`;
  return isYear ? year : `${hiredFrom}/${hiredTo}`;
};

export const describePeriod = ({ hiredFrom, hiredTo }: IEmployeesFilters): string => {
  const format = (date: string) => dayjs(date).format("DD.MM.YYYY");
  return [hiredFrom && `с ${format(hiredFrom)}`, hiredTo && `по ${format(hiredTo)}`]
    .filter(Boolean)
    .join(" ");
};
