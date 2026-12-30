import { toast } from "@shared/lib";
import { dateKey, getDayNorm, getDayState, type IWorkCalendar } from "./calendar";
import {
  MARK_CODES,
  MONTH_NAMES,
  NO_API_LABEL,
  NO_DEPARTMENT_NAME,
  REST_MARK,
  SUMMARY_ID,
  TRIP_MARK,
  UNKNOWN_VALUE,
  type ITimesheet,
  type ITimesheetRow,
  type TPeriodState,
} from "./model";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const showNotReady = (feature: string) => toast.info(`${feature}: ${NO_API_LABEL}`);

export const getUnitSheetId = (departmentId: number) => `dept-${departmentId}`;

/** Месяц из адреса «ГГГГ-ММ»: значение могли поправить руками. */
export const parseMonth = (value: string) =>
  MONTH_PATTERN.test(value)
    ? { year: Number(value.slice(0, 4)), month: Number(value.slice(5)) }
    : null;

export const getMonthTitle = (year: number, month: number) =>
  `${MONTH_NAMES[month - 1] ?? ""} ${year}`;

export const formatHours = (value: number) =>
  value.toLocaleString("ru-RU", { maximumFractionDigits: 1 });

/** Пока данных нет, прочерк честнее нуля. */
export const formatKnown = (value: number) => (value > 0 ? formatHours(value) : UNKNOWN_VALUE);

export const getMarkTone = (mark: string) => {
  if (mark === "") return "bg-zinc-100/70 dark:bg-th-base/60";
  return MARK_CODES.find((item) => item.code === mark)?.tone ?? "bg-white dark:bg-th-raised";
};

export const getRowTotals = (row: ITimesheetRow) => ({
  days: row.hours.filter((hours) => hours > 0).length,
  hours: row.hours.reduce((sum, hours) => sum + hours, 0),
});

/** Порядок строк сохраняется; новая полоса начинается со сменой подразделения. */
export const groupRowsBySection = (rows: readonly ITimesheetRow[]) => {
  const groups: { section: string; start: number; rows: ITimesheetRow[] }[] = [];
  rows.forEach((row, index) => {
    const last = groups[groups.length - 1];
    if (last && last.section === row.section) last.rows.push(row);
    else groups.push({ section: row.section, start: index + 1, rows: [row] });
  });
  return groups;
};

export const getTrips = (
  rows: readonly ITimesheetRow[],
  year: number,
  month: number,
  calendar: IWorkCalendar,
) =>
  rows.flatMap((row) => {
    const tripDays = row.marks.flatMap((mark, index) => (mark === TRIP_MARK ? [index + 1] : []));
    if (tripDays.length === 0) return [];
    const working = tripDays.filter((day) => getDayNorm(calendar, year, month, day) > 0).length;
    return [
      {
        id: row.id,
        name: row.fullName,
        calendar: tripDays.length,
        working,
        weekend: tripDays.length - working,
      },
    ];
  });

const getPeriodState = (summary: ITimesheet, units: ITimesheet[]): TPeriodState | null => {
  if (!summary.status) return null;
  if (summary.status === "approved") return "closed";
  if (summary.status === "submitted") return "approval";
  const isSigned = units.length > 0 && units.every((unit) => unit.status === "approved");
  return isSigned ? "ready" : "collecting";
};

/**
 * Отдельных табелей в API нет: сервер отдаёт сотрудников месяца целиком. Табель
 * подразделения — это его сотрудники, сводный — все вместе.
 */
const buildSheets = (
  rows: readonly ITimesheetRow[],
  year: number,
  month: number,
): { summary: ITimesheet; units: ITimesheet[] } => {
  const createSheet = (id: string, title: string, own: readonly ITimesheetRow[]): ITimesheet => {
    const totals = own.map(getRowTotals);
    return {
      id,
      kind: id === SUMMARY_ID ? "summary" : "unit",
      title,
      status: null,
      year,
      month,
      mode: "units",
      employees: own.length,
      workedDays: totals.reduce((sum, item) => sum + item.days, 0),
      workedHours: totals.reduce((sum, item) => sum + item.hours, 0),
      stepsTotal: 0,
      stepsSigned: 0,
      compilerName: "",
    };
  };
  const units = [...new Set(rows.map((row) => row.sheetId))].map((id) => {
    const own = rows.filter((row) => row.sheetId === id);
    return createSheet(id, own[0]?.section || NO_DEPARTMENT_NAME, own);
  });
  return { summary: createSheet(SUMMARY_ID, "Сводный табель", rows), units };
};

export const getPeriod = (rows: readonly ITimesheetRow[], year: number, month: number) => {
  const { summary, units } = buildSheets(rows, year, month);
  const approvedUnits = units.filter((unit) => unit.status === "approved").length;
  return {
    key: dateKey(year, month, 1).slice(0, 7),
    year,
    month,
    title: getMonthTitle(year, month),
    summary,
    units,
    state: getPeriodState(summary, units),
    isSingle: summary.mode === "single",
    total: units.length || (summary.mode === "single" ? 1 : 0),
    approved: units.length > 0 ? approvedUnits : Number(summary.status === "approved"),
  };
};

export type TPeriod = ReturnType<typeof getPeriod>;

export type TBulkMode = "calendar" | "mark" | "row" | "previous";

interface IBulkInput {
  row: ITimesheetRow;
  source?: ITimesheetRow;
  year: number;
  month: number;
  from: number;
  to: number;
  mode: TBulkMode;
  mark: string;
  isEmptyOnly: boolean;
  calendar: IWorkCalendar;
}

export const buildBulkMarks = ({ row, year, month, calendar, ...input }: IBulkInput) =>
  row.marks.map((old, index) => {
    const day = index + 1;
    if (day < input.from || day > input.to || (input.isEmptyOnly && old !== "")) return old;
    if (input.mode === "row" || input.mode === "previous") return input.source?.marks[index] || old;
    if (input.mode === "mark") return input.mark;
    const norm = getDayNorm(calendar, year, month, day);
    if (norm === 0) return REST_MARK;
    return getDayState(calendar, year, month, day) === "short"
      ? String(Math.min(norm, Number(input.mark)))
      : input.mark;
  });
