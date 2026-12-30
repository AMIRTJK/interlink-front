import { dateKey, getDayNorm, getMonthNorm } from "../../calendar";
import type { TTimesheetData } from "../../api/useTimesheetData";
import { getRowTotals } from "../../lib";
import { isHoursInput } from "../../marks";
import {
  MARK_CODES,
  MONTH_NAMES,
  NO_DEPARTMENT_NAME,
  REMOTE_MARK,
  REST_MARK,
  SAVED_MARK_CODES,
  TRIP_MARK,
} from "../../model";

export const ABSENCE_CODES = SAVED_MARK_CODES.filter(
  ({ code }) => code !== REST_MARK && code !== TRIP_MARK && code !== REMOTE_MARK,
);

const TOP_LIMIT = 8;

const add = (map: Map<string, number>, key: string, value: number) =>
  map.set(key, (map.get(key) ?? 0) + value);

const getTop = (map: Map<string, number>) =>
  [...map]
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ru"))
    .slice(0, TOP_LIMIT)
    .map(([name, value]) => ({ name, value }));

/** Год табелей в рядах для графиков. */
export const buildAnalytics = ({ rowsByMonth, calendar }: TTimesheetData, year: number) => {
  const marks = new Map<string, number>();
  const units = new Map<string, number>();
  const absentPeople = new Map<string, number>();
  let worked = 0;

  const months = MONTH_NAMES.flatMap((name, monthIndex) => {
    const month = monthIndex + 1;
    const monthRows = rowsByMonth.get(dateKey(year, month, 1).slice(0, 7)) ?? [];
    if (monthRows.length === 0) return [];
    const codes = new Map<string, number>(ABSENCE_CODES.map(({ code }) => [code, 0]));
    let hours = 0;
    let overtime = 0;
    let trips = 0;

    monthRows.forEach((row) => {
      const rowHours = getRowTotals(row).hours;
      hours += rowHours;
      add(units, row.section || NO_DEPARTMENT_NAME, rowHours);
      row.marks.forEach((mark, index) => {
        if (isHoursInput(mark)) {
          worked += 1;
          overtime += Math.max(0, Number(mark) - getDayNorm(calendar, year, month, index + 1));
        } else if (codes.has(mark)) {
          add(codes, mark, 1);
          add(marks, mark, 1);
          add(absentPeople, row.fullName, 1);
        } else if (mark === TRIP_MARK || mark === REMOTE_MARK) {
          if (mark === TRIP_MARK) trips += 1;
          add(marks, mark, 1);
        }
      });
    });

    return [
      {
        label: name.slice(0, 3),
        hours,
        overtime,
        trips,
        employees: monthRows.length,
        norm: monthRows.length * getMonthNorm(calendar, year, month).hours,
        absent: [...codes.values()].reduce((sum, value) => sum + value, 0),
        ...Object.fromEntries(codes),
      },
    ];
  });

  const sum = (key: "hours" | "norm" | "absent" | "trips" | "employees") =>
    months.reduce((total, month) => total + month[key], 0);
  const absent = sum("absent");

  return {
    months,
    hasRows: months.some((month) => month.employees > 0),
    structure: [
      { code: "Явки", label: "отработанные дни", value: worked },
      ...MARK_CODES.filter(({ code }) => code !== REST_MARK).map(({ code, label }) => ({
        code,
        label,
        value: marks.get(code) ?? 0,
      })),
    ].filter((item) => item.value > 0),
    units: getTop(units),
    absentPeople: getTop(absentPeople),
    totals: {
      hours: sum("hours"),
      norm: sum("norm"),
      trips: sum("trips"),
      absent,
      absenceRate: worked + absent > 0 ? (absent / (worked + absent)) * 100 : 0,
      averageEmployees: months.length > 0 ? sum("employees") / months.length : 0,
    },
  };
};

export type TAnalytics = ReturnType<typeof buildAnalytics>;
