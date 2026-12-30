import type { Dayjs } from "dayjs";

/**
 * Временный пример табеля: контракт API табеля ещё не согласован. Когда появится
 * ручка, этот файл заменяется запросом, а разметка вкладки остаётся.
 */
export type TTimesheetMark = "present" | "vacation" | "sick";

export interface ITimesheetDay {
  day: number;
  /** null — день ещё не наступил. */
  mark: TTimesheetMark | null;
}

const VACATION_LENGTH = 5;
const VACATION_START_SPREAD = 9;
const SICK_STEP = 7;

const isWorkday = (date: Dayjs) => date.day() !== 0 && date.day() !== 6;

/** Рабочие дни месяца; для одного сотрудника отметки всегда одинаковые. */
export const buildDemoTimesheet = (employeeId: number, today: Dayjs): ITimesheetDay[] => {
  const workdays = Array.from({ length: today.daysInMonth() }, (_, index) =>
    today.date(index + 1),
  ).filter(isWorkday);

  const vacationStart = 3 + (employeeId % VACATION_START_SPREAD);
  const sickIndex = (employeeId * SICK_STEP) % workdays.length;

  const getMark = (index: number): TTimesheetMark => {
    if (index >= vacationStart && index < vacationStart + VACATION_LENGTH) return "vacation";
    return index === sickIndex ? "sick" : "present";
  };

  return workdays.map((date, index) => ({
    day: date.date(),
    mark: date.isAfter(today, "day") ? null : getMark(index),
  }));
};
