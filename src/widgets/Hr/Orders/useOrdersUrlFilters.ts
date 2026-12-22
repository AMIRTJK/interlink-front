import { useMemo } from "react";
import dayjs from "dayjs";
import { pickUrlOption, useUrlSearchText, useUrlState } from "@shared/lib";
import {
  MINISTER_FILTERS,
  ORDER_STATUS_FILTERS,
  ORDER_TYPES,
  type TMinisterFilter,
  type TOrderStatusFilter,
} from "./model";
import { ORDER_DATE_FORMAT } from "./orderPayload";

/** Поля панели «Фильтры» — их и очищает кнопка «Сбросить». */
const PANEL_DEFAULTS = {
  types: "",
  dateFrom: "",
  dateTo: "",
  executor: "",
  minister: "all",
};

const URL_DEFAULTS = { search: "", status: "all", ...PANEL_DEFAULTS };

const TYPES_SEPARATOR = ",";
const KNOWN_TYPES: readonly string[] = ORDER_TYPES;

const pickDate = (value: string) =>
  dayjs(value).format(ORDER_DATE_FORMAT) === value ? value : "";

/** Поиск и фильтры списка приказов; живут в адресе страницы. */
export const useOrdersUrlFilters = () => {
  const [state, setState] = useUrlState(URL_DEFAULTS);

  const [searchQuery, setSearchQuery] = useUrlSearchText(state.search, (search) =>
    setState({ search }),
  );
  const [executorQuery, setExecutorQuery] = useUrlSearchText(state.executor, (executor) =>
    setState({ executor }),
  );

  const selectedTypes = useMemo(
    () => state.types.split(TYPES_SEPARATOR).filter((type) => KNOWN_TYPES.includes(type)),
    [state.types],
  );

  const handleResetFilters = () => {
    // Через поле, а не только через адрес: отменяет ещё не записанный ввод.
    setExecutorQuery("");
    setState(PANEL_DEFAULTS);
  };

  return {
    searchQuery,
    setSearchQuery,
    executorQuery,
    setExecutorQuery,
    statusFilter: pickUrlOption(state.status, ORDER_STATUS_FILTERS, "all"),
    setStatusFilter: (status: TOrderStatusFilter) => setState({ status }),
    selectedTypes,
    setSelectedTypes: (types: string[]) => setState({ types: types.join(TYPES_SEPARATOR) }),
    dateFrom: pickDate(state.dateFrom),
    dateTo: pickDate(state.dateTo),
    setPeriod: (dateFrom: string, dateTo: string) => setState({ dateFrom, dateTo }),
    ministerFilter: pickUrlOption(state.minister, MINISTER_FILTERS, "all"),
    setMinisterFilter: (minister: TMinisterFilter) => setState({ minister }),
    handleResetFilters,
  };
};
