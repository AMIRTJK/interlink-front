import dayjs from "dayjs";
import type { IEmployee } from "../model";

/**
 * Демо-значения для данных, которых API ещё не отдаёт: дата приёма и табель.
 * Когда ручки появятся, меняется только этот файл.
 */

const DEMO_TENURE_DAYS = 12 * 365;
const HASH_MULTIPLIER = 2654435761;

export interface ITimesheetTotals {
  present: number;
  vacation: number;
  sick: number;
}

/** От `id`, а не случайно: у сотрудника одно и то же значение при каждом открытии. */
const hashId = (id: number) => Math.imul(id + 1, HASH_MULTIPLIER) >>> 0;

const demoHireDate = (id: number) =>
  dayjs()
    .subtract(hashId(id) % DEMO_TENURE_DAYS, "day")
    .format("YYYY-MM-DD");

export const getHireDates = (employees: IEmployee[], isDemo: boolean): string[] =>
  employees.map((e) => (isDemo ? demoHireDate(e.id) : e.hireDate)).filter(Boolean);

/** Рабочие дни (пн–пт) с начала месяца по сегодня. */
const countWorkdays = () => {
  const today = dayjs();
  let days = 0;
  for (let date = 1; date <= today.date(); date += 1) {
    const weekday = today.date(date).day();
    if (weekday !== 0 && weekday !== 6) days += 1;
  }
  return days;
};

export const getTimesheet = (employees: IEmployee[]): ITimesheetTotals => {
  const workdays = countWorkdays();
  const totals: ITimesheetTotals = { present: 0, vacation: 0, sick: 0 };
  for (const { id } of employees) {
    const hash = hashId(id);
    const vacation = hash % 9 === 4 ? Math.min(workdays, 3 + (hash % 5)) : 0;
    const sick = hash % 7 === 0 ? Math.min(workdays - vacation, 1 + (hash % 3)) : 0;
    totals.vacation += vacation;
    totals.sick += sick;
    totals.present += workdays - vacation - sick;
  }
  return totals;
};
