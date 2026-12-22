import { useMemo } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { pickUrlOption, useUrlState } from "@shared/lib";
import type { ViewMode } from "../model";

const DATE_FORMAT = "YYYY-MM-DD";
const VIEW_MODES: ViewMode[] = ["day", "week", "month"];

/** Пустая дата — сегодня: ссылка без даты всегда открывает текущий день. */
const URL_DEFAULTS = { view: "month", date: "" };

/** Вид и выбранная дата календаря; живут в адресе страницы. */
export const useCalendarUrlState = () => {
  const [state, setState] = useUrlState(URL_DEFAULTS);

  const currentDate = useMemo(() => {
    const date = dayjs(state.date || undefined);
    return date.format(DATE_FORMAT) === state.date ? date : dayjs();
  }, [state.date]);

  return {
    viewMode: pickUrlOption(state.view, VIEW_MODES, "month"),
    setViewMode: (view: ViewMode) => setState({ view }),
    currentDate,
    setCurrentDate: (date: Dayjs) =>
      setState({ date: date.isSame(dayjs(), "day") ? "" : date.format(DATE_FORMAT) }),
  };
};
