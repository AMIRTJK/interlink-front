import { parseUrlPage, pickUrlOption, useUrlSearchText, useUrlState } from "@shared/lib";
import { DOCUMENT_STATUSES } from "../../Documents/model";
import { ORDER_PAGE_SIZE } from "../model";
import {
  ALL,
  type IOrderFilters,
  MIN_ORDER_DAY,
  ORDER_PAGE_SIZE_OPTIONS,
  REGISTRY_VIEWS,
  type TRegistryView,
  type TStatusFilter,
} from "./model";

const FILTER_DEFAULTS = { type: ALL, department: ALL, status: ALL, from: "", to: "" };

const URL_DEFAULTS = {
  ...FILTER_DEFAULTS,
  view: "cards",
  search: "",
  page: "1",
  pageSize: String(ORDER_PAGE_SIZE),
};

const STATUS_VALUES: readonly TStatusFilter[] = [ALL, ...DOCUMENT_STATUSES];
const PAGE_SIZE_VALUES = ORDER_PAGE_SIZE_OPTIONS.map(String);

/** День из адреса; несуществующий («2026-02-31») отбрасываем. */
const parseUrlDay = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < MIN_ORDER_DAY) return "";
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : "";
};

/** Вид, отбор, поиск и страница реестра; живут в адресе страницы. */
export const useRegistryUrlState = () => {
  const [state, setState] = useUrlState(URL_DEFAULTS);
  const [searchText, setSearchText] = useUrlSearchText(state.search, (search) =>
    setState({ search, page: "1" }),
  );

  return {
    view: pickUrlOption<TRegistryView>(state.view, REGISTRY_VIEWS, "cards"),
    setView: (view: TRegistryView) => setState({ view }),
    /** Вид и подразделение проверяет реестр: их список приходит с приказами. */
    filters: {
      type: state.type,
      department: state.department,
      status: pickUrlOption(state.status, STATUS_VALUES, ALL),
      from: parseUrlDay(state.from),
      to: parseUrlDay(state.to),
    } satisfies IOrderFilters,
    setFilters: (patch: Partial<IOrderFilters>) => setState({ ...patch, page: "1" }),
    resetFilters: () => setState({ ...FILTER_DEFAULTS, page: "1" }),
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
      setState({ ...FILTER_DEFAULTS, search: "", page: "1" });
    },
    page: parseUrlPage(state.page),
    setPage: (page: number) => setState({ page: String(page) }),
    pageSize: Number(pickUrlOption(state.pageSize, PAGE_SIZE_VALUES, URL_DEFAULTS.pageSize)),
    setPageSize: (size: number) => setState({ pageSize: String(size), page: "1" }),
  };
};
