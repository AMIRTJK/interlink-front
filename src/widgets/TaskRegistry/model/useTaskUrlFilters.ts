import { useMemo } from "react";
import dayjs from "dayjs";
import { parseUrlPage, pickUrlOption, useUrlState } from "@shared/lib";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "./constants";
import {
  DATE_TYPE_OPTIONS,
  DEFAULT_FILTERS,
  SORT_FIELD_OPTIONS,
  TASK_PROGRESS_FILTERS,
  type SortDir,
  type TaskFilters,
} from "./filters";
import type { Priority, TaskStatus } from "./types";

const MINE_ON = "1";
const DATE_FORMAT = "YYYY-MM-DD";

const URL_DEFAULTS = { ...DEFAULT_FILTERS, mine: "", page: "1" };

const STATUS_VALUES: (TaskStatus | "")[] = ["", ...STATUS_OPTIONS.map((o) => o.value)];
const PRIORITY_VALUES: (Priority | "")[] = ["", ...PRIORITY_OPTIONS.map((o) => o.value)];
const SORT_VALUES = SORT_FIELD_OPTIONS.map((o) => o.id);
const DATE_TYPE_VALUES = DATE_TYPE_OPTIONS.map((o) => o.id);
const DIR_VALUES: SortDir[] = ["asc", "desc"];

const pickDate = (value: string) =>
  dayjs(value).format(DATE_FORMAT) === value ? value : DEFAULT_FILTERS.date;

/** Фильтры и страница реестра задач; живут в адресе страницы. */
export const useTaskUrlFilters = () => {
  const [state, setState] = useUrlState(URL_DEFAULTS);

  const filters = useMemo<TaskFilters>(
    () => ({
      search: state.search,
      status: pickUrlOption(state.status, STATUS_VALUES, DEFAULT_FILTERS.status),
      priority: pickUrlOption(state.priority, PRIORITY_VALUES, DEFAULT_FILTERS.priority),
      assigneeId: /^\d+$/.test(state.assigneeId) ? state.assigneeId : DEFAULT_FILTERS.assigneeId,
      progress: pickUrlOption(state.progress, TASK_PROGRESS_FILTERS, DEFAULT_FILTERS.progress),
      mine: state.mine === MINE_ON,
      sort: pickUrlOption(state.sort, SORT_VALUES, DEFAULT_FILTERS.sort),
      dir: pickUrlOption(state.dir, DIR_VALUES, DEFAULT_FILTERS.dir),
      date: pickDate(state.date),
      dateType: pickUrlOption(state.dateType, DATE_TYPE_VALUES, DEFAULT_FILTERS.dateType),
    }),
    [state],
  );

  const setFilters = ({ mine, ...patch }: Partial<TaskFilters>) =>
    setState({
      ...patch,
      ...(mine === undefined ? {} : { mine: mine ? MINE_ON : "" }),
      page: "1",
    });

  return {
    filters,
    setFilters,
    page: parseUrlPage(state.page),
    setPage: (page: number) => setState({ page: String(page) }),
  };
};
