import { useMemo } from "react";
import { parseUrlPage, pickUrlOption, useUrlSearchText, useUrlState } from "@shared/lib";
import {
  EMPTY_EMPLOYEES_FILTERS,
  IEmployeesFilters,
  PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
  STATUS_META,
} from "./model";

const URL_DEFAULTS = {
  search: "",
  ...EMPTY_EMPLOYEES_FILTERS,
  page: "1",
  pageSize: String(PAGE_SIZE),
};

const STATUS_VALUES = [EMPTY_EMPLOYEES_FILTERS.status, ...Object.keys(STATUS_META)];
const PAGE_SIZE_VALUES = PAGE_SIZE_OPTIONS.map(String);

const pickSalary = (value: string) => (Number.isFinite(Number(value)) ? value : "");

/** Поиск, фильтры и страница списка сотрудников; живут в адресе страницы. */
export const useEmployeesUrlFilters = () => {
  const [state, setState] = useUrlState(URL_DEFAULTS);
  const { status, department, salaryMin, salaryMax } = state;

  const filters = useMemo<IEmployeesFilters>(
    () => ({
      status: pickUrlOption(status, STATUS_VALUES, EMPTY_EMPLOYEES_FILTERS.status),
      department: /^\d+$/.test(department) ? department : EMPTY_EMPLOYEES_FILTERS.department,
      salaryMin: pickSalary(salaryMin),
      salaryMax: pickSalary(salaryMax),
    }),
    [status, department, salaryMin, salaryMax],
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
    page: parseUrlPage(state.page),
    setPage: (page: number) => setState({ page: String(page) }),
    pageSize: Number(pickUrlOption(state.pageSize, PAGE_SIZE_VALUES, URL_DEFAULTS.pageSize)),
    setPageSize: (size: number) => setState({ pageSize: String(size), page: "1" }),
  };
};
