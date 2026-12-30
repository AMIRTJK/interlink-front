import { CalendarDays } from "lucide-react";
import { cn } from "@shared/lib";
import {
  dateKey,
  getDayState,
  getMonthNorm,
  isoWeekday,
  WEEKDAYS,
  type IWorkCalendar,
} from "../../calendar";
import { formatHours } from "../../lib";
import { MONTH_NAMES } from "../../model";
import { INK, LINE, MUTED, SURFACE, TEXT, TILE } from "../common/classes";
import { DAY_STATE_META, LEGEND_STATES } from "./dayStates";

interface IProps {
  year: number;
  calendar: IWorkCalendar;
  onDayClick: (day: string) => void;
}

export const YearCalendar = ({ year, calendar, onDayClick }: IProps) => {
  const months = MONTH_NAMES.map((name, index) => ({
    name,
    month: index + 1,
    norm: getMonthNorm(calendar, year, index + 1),
  }));
  const sum = (key: "working" | "off" | "holidays" | "hours") =>
    months.reduce((total, item) => total + item.norm[key], 0);
  const yearly = [
    ["Рабочих дней", sum("working")],
    ["Выходных и праздничных", sum("off")],
    ["Из них праздников", sum("holidays")],
    ["Норма часов за год", formatHours(sum("hours"))],
  ];

  return (
    <section
      aria-label="Производственный календарь"
      className={cn(SURFACE, "rounded-3xl p-5 shadow-xs", TEXT)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <CalendarDays className={cn("size-4", INK)} />
            Производственный календарь · {year}
          </h2>
          <p className={cn("mt-0.5 text-sm", MUTED)}>
            Нажмите на день, чтобы отметить праздник, перенос выходного или сокращённый день.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
          {LEGEND_STATES.map((state) => (
            <li key={state} className="flex items-center gap-1.5">
              <span className={cn("size-3.5 rounded-md", DAY_STATE_META[state].className)} />
              {DAY_STATE_META[state].label}
            </li>
          ))}
        </ul>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {yearly.map(([label, value]) => (
          <div key={label} className={TILE}>
            <dt className={cn("text-xs", MUTED)}>{label}</dt>
            <dd className={cn("mt-1 text-xl font-semibold tabular-nums", INK)}>{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {months.map(({ name, month, norm }) => (
          <li key={month} className={cn("rounded-2xl border p-3.5", LINE)}>
            <div className="flex items-baseline justify-between gap-2">
              <h3 className={cn("text-sm font-semibold", INK)}>{name}</h3>
              <p className={cn("text-[11px] tabular-nums", MUTED)}>
                {norm.working} раб. дн. · {formatHours(norm.hours)} ч
              </p>
            </div>
            <div
              role="group"
              aria-label={`${name} ${year}`}
              className="mt-2.5 grid grid-cols-7 gap-1 text-center text-xs"
            >
              {WEEKDAYS.map((weekday) => (
                <span
                  key={weekday}
                  aria-hidden="true"
                  className={cn("pb-1 text-[10px] font-medium", MUTED)}
                >
                  {weekday}
                </span>
              ))}
              {Array.from({ length: norm.calendar }, (_, index) => {
                const day = index + 1;
                const key = dateKey(year, month, day);
                const { label, className } = DAY_STATE_META[getDayState(calendar, year, month, day)];
                const title = calendar.days.get(key)?.title;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={`${day} ${name.toLowerCase()}: ${label}${title ? `, ${title}` : ""}`}
                    onClick={() => onDayClick(key)}
                    style={day === 1 ? { gridColumnStart: isoWeekday(year, month, 1) } : undefined}
                    className={cn(
                      "grid aspect-square place-items-center rounded-lg tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-th-accent-500",
                      className,
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
