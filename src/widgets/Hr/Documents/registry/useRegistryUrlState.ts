import { parseUrlPage, pickUrlOption, useUrlSearchText, useUrlState } from "@shared/lib";
import { PAGE_SIZE_OPTIONS } from "../../Employees/model";
import {
  DEFAULT_PAGE_SIZE,
  REGISTRY_FILTERS,
  REGISTRY_VIEWS,
  type TRegistryFilter,
  type TRegistryView,
} from "./model";

const URL_DEFAULTS = {
  view: "cards",
  filter: "all",
  search: "",
  page: "1",
  pageSize: String(DEFAULT_PAGE_SIZE),
};

const FILTER_VALUES = REGISTRY_FILTERS.map(({ value }) => value);
const PAGE_SIZE_VALUES = PAGE_SIZE_OPTIONS.map(String);

/** Вид, фильтр, поиск и страница реестра; живут в адресе страницы. */
export const useRegistryUrlState = () => {
  const [state, setState] = useUrlState(URL_DEFAULTS);
  const [searchText, setSearchText] = useUrlSearchText(state.search, (search) =>
    setState({ search, page: "1" }),
  );

  return {
    view: pickUrlOption<TRegistryView>(state.view, REGISTRY_VIEWS, "cards"),
    setView: (view: TRegistryView) => setState({ view }),
    filter: pickUrlOption<TRegistryFilter>(state.filter, FILTER_VALUES, "all"),
    setFilter: (filter: TRegistryFilter) => setState({ filter, page: "1" }),
    search: state.search.trim(),
    searchText,
    setSearchText,
    // Поле очищаем вместе с адресом: недописанный ввод иначе вернулся бы с задержкой.
    clearSearch: () => {
      setSearchText("");
      setState({ search: "", page: "1" });
    },
    resetSelection: () => {
      setSearchText("");
      setState({ search: "", filter: "all", page: "1" });
    },
    page: parseUrlPage(state.page),
    setPage: (page: number) => setState({ page: String(page) }),
    pageSize: Number(pickUrlOption(state.pageSize, PAGE_SIZE_VALUES, URL_DEFAULTS.pageSize)),
    setPageSize: (size: number) => setState({ pageSize: String(size), page: "1" }),
  };
};
