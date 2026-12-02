import { memo } from "react";
import type { Dayjs } from "dayjs";
import { getWeekdayLabel, isWeekendDay } from "../lib";
import { DAYS_IN_WEEK } from "../model";

interface IProps {
  days: Dayjs[];
}

/** Шапка месяца: дни недели над колонками, первый — понедельник. */
export const MonthWeekdays = memo(({ days }: IProps) => (
  <div className="grid! grid-cols-7! gap-3.5! text-center!">
    {days.slice(0, DAYS_IN_WEEK).map((day) => (
      <span
        key={day.day()}
        className={`text-xs! font-semibold! uppercase! tracking-wide! ${
          isWeekendDay(day) ? "text-[#f97316]!" : "text-slate-500! dark:text-slate-400!"
        }`}
      >
        {getWeekdayLabel(day)}
      </span>
    ))}
  </div>
));
