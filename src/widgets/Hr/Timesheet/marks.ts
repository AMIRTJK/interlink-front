import { getDayNorm, dateKey, daysInMonth, type IWorkCalendar } from "./calendar";
import { MARK_CODES, type ITimesheetEntry, type ITimesheetRow, type TEntryStatus } from "./model";

const HOURS_PATTERN = /^\d{1,2}(\.\d{1,2})?$/;
const MINUTES_IN_HOUR = 60;

export const isHoursMark = (mark: string) => HOURS_PATTERN.test(mark) && Number(mark) <= 24;

/** Введённые часы: ноль допустим только в ответе сервера. */
export const isHoursInput = (mark: string) => isHoursMark(mark) && Number(mark) > 0;

const getMarkStatus = (mark: string): TEntryStatus | null =>
  isHoursMark(mark) ? "present" : (MARK_CODES.find((item) => item.code === mark)?.status ?? null);

/** Отметка, которую можно сохранить: стереть день или поставить РТ, РБ, МТ сервер не умеет. */
export const isValidMark = (mark: string) => isHoursInput(mark) || getMarkStatus(mark) !== null;

export const getEntryMark = (entry?: ITimesheetEntry) => {
  if (!entry) return "";
  if (entry.status === "present") {
    return String(Math.round(((entry.worked_minutes ?? 0) / MINUTES_IN_HOUR) * 100) / 100);
  }
  return MARK_CODES.find((item) => item.status === entry.status)?.code ?? "";
};

const isWorkedStatus = (status: TEntryStatus) =>
  status === "present" || status === "remote" || status === "business_trip";

interface IBuildEntryParams {
  date: string;
  mark: string;
  /** Норма часов этого дня по календарю. */
  norm: number;
  current?: ITimesheetEntry;
}

export const buildEntry = ({ date, mark, norm, current }: IBuildEntryParams): ITimesheetEntry => {
  const status = getMarkStatus(mark) ?? "present";
  const normMinutes = Math.round(norm * MINUTES_IN_HOUR);
  const getWorked = () => {
    if (isHoursMark(mark)) return Math.round(Number(mark) * MINUTES_IN_HOUR);
    return isWorkedStatus(status) ? normMinutes : 0;
  };
  const entry: ITimesheetEntry = {
    ...current,
    work_date: date,
    status,
    planned_minutes: current?.planned_minutes ?? normMinutes,
    worked_minutes: getWorked(),
  };
  // Приход и уход прошлой отметки у отпуска или больничного остаться не должны.
  if (current && !isWorkedStatus(status)) {
    entry.check_in_time = null;
    entry.check_out_time = null;
  }
  return entry;
};

/** Отметки и часы по дням месяца всегда считаются из записей, чтобы не разойтись с ними. */
export const withEntries = (
  row: Omit<ITimesheetRow, "marks" | "hours" | "entries">,
  entries: ReadonlyMap<string, ITimesheetEntry>,
  year: number,
  month: number,
): ITimesheetRow => {
  const days = Array.from({ length: daysInMonth(year, month) }, (_, index) =>
    entries.get(dateKey(year, month, index + 1)),
  );
  return {
    ...row,
    entries,
    marks: days.map(getEntryMark),
    hours: days.map((entry) => (entry?.worked_minutes ?? 0) / MINUTES_IN_HOUR),
  };
};

/** Записи для дней, где новая отметка отличается от текущей. */
export const buildChangedEntries = (
  row: ITimesheetRow,
  marks: readonly string[],
  year: number,
  month: number,
  calendar: IWorkCalendar,
) =>
  marks.flatMap((mark, index) => {
    if (mark === row.marks[index] || !isValidMark(mark)) return [];
    const day = index + 1;
    const date = dateKey(year, month, day);
    const norm = getDayNorm(calendar, year, month, day);
    return [
      { user_id: row.employeeId, ...buildEntry({ date, mark, norm, current: row.entries.get(date) }) },
    ];
  });
