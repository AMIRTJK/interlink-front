import { useMemo } from "react";
import dayjs from "dayjs";
import { parseUrlPage, pickUrlOption, useUrlSearchText, useUrlState } from "@shared/lib";
import { PAGE_SIZE, PAGE_SIZE_OPTIONS, STATUS_META } from "./model";
import {
  AGE_RANGES,
  ALL,
  CURRENCY_OPTIONS,
  EMPTY_EMPLOYEES_FILTERS,
  GENDER_OPTIONS,
  type IEmployeesFilters,
  SORT_OPTIONS,
  TENURE_RANGES,
} from "./filters";

const URL_DEFAULTS = {
  search: "",
  ...EMPTY_EMPLOYEES_FILTERS,
  archive: "",
  page: "1",
  pageSize: String(PAGE_SIZE),
};

const ARCHIVE_ON = "1";

const withAll = (options: { value: string }[]) => [ALL, ...options.map(({ value }) => value)];

const STATUS_VALUES = [ALL, ...Object.keys(STATUS_META)];
const GENDER_VALUES = withAll(GENDER_OPTIONS);
const AGE_VALUES = withAll(AGE_RANGES);
const TENURE_VALUES = withAll(TENURE_RANGES);
const CURRENCY_VALUES = withAll(CURRENCY_OPTIONS);
const SORT_VALUES = SORT_OPTIONS.map(({ value }) => value);
const PAGE_SIZE_VALUES = PAGE_SIZE_OPTIONS.map(String);

const pickId = (value: string) => (/^\d+$/.test(value) ? value : ALL);
const pickSalary = (value: string) => (Number.isFinite(Number(value)) ? value : "");
const pickDate = (value: string) => (dayjs(value).format("YYYY-MM-DD") === value ? value : "");

/** Поиск, фильтры и страница списка сотрудников; живут в адресе страницы. */
export const useEmployeesUrlFilters = () => {
  const [state, setState] = useUrlState(URL_DEFAULTS);

  const filters = useMemo<IEmployeesFilters>(
    () => ({
      organization: pickId(state.organization),
      department: pickId(state.department),
      position: state.position,
      status: pickUrlOption(state.status, STATUS_VALUES, ALL),
      gender: pickUrlOption(state.gender, GENDER_VALUES, ALL),
      age: pickUrlOption(state.age, AGE_VALUES, ALL),
      tenure: pickUrlOption(state.tenure, TENURE_VALUES, ALL),
      hiredFrom: pickDate(state.hiredFrom),
      hiredTo: pickDate(state.hiredTo),
      salaryMin: pickSalary(state.salaryMin),
      salaryMax: pickSalary(state.salaryMax),
      currency: pickUrlOption(state.currency, CURRENCY_VALUES, ALL),
      sort: pickUrlOption(state.sort, SORT_VALUES, EMPTY_EMPLOYEES_FILTERS.sort),
    }),
    [state],
  );

  const [searchText, setSearchText] = useUrlSearchText(state.search, (search) =>
    setState({ search, page: "1" }),
  );

  return {
    search: state.search,
    searchText,
    setSearchText,
    filters,
    setFilters: (next: IEmployeesFilters) => setState({ ...next, page: "1" }),
    isArchiveView: state.archive === ARCHIVE_ON,
    setIsArchiveView: (isOn: boolean) =>
      setState({ archive: isOn ? ARCHIVE_ON : "", page: "1" }),
    page: parseUrlPage(state.page),
    setPage: (page: number) => setState({ page: String(page) }),
    pageSize: Number(pickUrlOption(state.pageSize, PAGE_SIZE_VALUES, URL_DEFAULTS.pageSize)),
    setPageSize: (size: number) => setState({ pageSize: String(size), page: "1" }),
  };
};
