import { useState } from "react";
import { useProfileUrlState } from "@features/Profile";
import { AppRoutes } from "@shared/config";
import { pickUrlOption, useDebouncedCallback } from "@shared/lib";
import type { ISortConfig, TFilterTab, TSortField } from "../model/types";

const SEARCH_DEBOUNCE_MS = 400;

const FILTER_DEFAULTS = {
  search: "",
  status: "all",
  sort: "dueDate",
  dir: "desc",
};

const FILTER_TABS: TFilterTab[] = ["all", "new", "in_progress", "review", "completed", "overdue"];
const SORT_FIELDS: TSortField[] = ["dueDate", "priority", "status"];
const SORT_ORDERS: ISortConfig["order"][] = ["asc", "desc"];

/** Поиск, вкладка статуса и сортировка реестра заметок — в адресе страницы. */
export const useTasksFilters = () => {
  const [state, setState] = useProfileUrlState(AppRoutes.PROFILE_TASKS, FILTER_DEFAULTS);
  const appliedSearch = state.search.trim();

  const [searchInput, setSearchInput] = useState(appliedSearch);
  // Последний поиск, известный полю: по нему отличаем свою запись в адрес от
  // перехода «Назад», чтобы не затирать то, что пользователь ещё набирает.
  const [knownSearch, setKnownSearch] = useState(appliedSearch);
  const [prevSearch, setPrevSearch] = useState(appliedSearch);

  if (prevSearch !== appliedSearch) {
    setPrevSearch(appliedSearch);
    if (knownSearch !== appliedSearch) {
      setKnownSearch(appliedSearch);
      setSearchInput(appliedSearch);
    }
  }

  const applySearch = useDebouncedCallback((value: unknown) => {
    const search = String(value).trim();
    if (search === appliedSearch) return;
    setKnownSearch(search);
    setState({ search });
  }, SEARCH_DEBOUNCE_MS);

  const sortConfig: ISortConfig = {
    field: pickUrlOption(state.sort, SORT_FIELDS, "dueDate"),
    order: pickUrlOption(state.dir, SORT_ORDERS, "desc"),
  };

  return {
    searchInput,
    appliedSearch,
    filterTab: pickUrlOption(state.status, FILTER_TABS, "all"),
    sortConfig,
    changeSearch: (value: string) => {
      setSearchInput(value);
      applySearch(value);
    },
    changeFilterTab: (status: TFilterTab) => setState({ status }),
    changeSort: (field: TSortField) =>
      setState({
        sort: field,
        dir: sortConfig.field === field && sortConfig.order === "asc" ? "desc" : "asc",
      }),
  };
};
