import * as React from "react";
import { parseUrlPage, useUrlState } from "@shared/lib";
import { USER_STATUS_OPTIONS } from "./usersViewModel";

const URL_DEFAULTS = { search: "", role: "", department: "", status: "", page: "1" };

const STATUS_VALUES = USER_STATUS_OPTIONS.map((option) => option.value);

/** Пока справочник не загружен, проверить значение из адреса нечем — верим ему. */
const pickFromDirectory = (value: string, names: string[]): string | null =>
  value && (names.length === 0 || names.includes(value)) ? value : null;

/** Поиск, фильтры и страница списка пользователей; живут в адресе страницы. */
export const useUsersUrlFilters = (roleNames: string[], departmentNames: string[]) => {
  const [state, setState] = useUrlState(URL_DEFAULTS);

  // Поиск применяется по Enter или кнопке, до этого текст живёт только в поле.
  const [searchValue, setSearchValue] = React.useState(state.search);
  const [syncedSearch, setSyncedSearch] = React.useState(state.search);
  if (syncedSearch !== state.search) {
    setSyncedSearch(state.search);
    if (searchValue === syncedSearch) setSearchValue(state.search);
  }

  return {
    searchValue,
    setSearchValue,
    searchQuery: state.search,
    setSearchQuery: (search: string) => setState({ search, page: "1" }),
    chipFilter: pickFromDirectory(state.role, roleNames),
    setChipFilter: (role: string | null) => setState({ role: role ?? "", page: "1" }),
    departmentFilter: pickFromDirectory(state.department, departmentNames),
    setDepartmentFilter: (department: string | null) =>
      setState({ department: department ?? "", page: "1" }),
    statusFilter: STATUS_VALUES.find((value) => value === state.status) ?? null,
    setStatusFilter: (status: string | null) => setState({ status: status ?? "", page: "1" }),
    currentPage: parseUrlPage(state.page),
    setCurrentPage: (page: number) => setState({ page: String(page) }),
  };
};
