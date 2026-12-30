import { useState } from "react";
import dayjs from "dayjs";
import { cn } from "@shared/lib";
import { NoBackendNote } from "../../common";
import { buildDemoTimesheet, type TTimesheetMark } from "../demoTimesheet";

const MARKS: { key: TTimesheetMark; label: string; code: string; className: string }[] = [
  {
    key: "present",
    label: "Явка",
    code: "Я",
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/35 dark:text-emerald-300",
  },
  {
    key: "vacation",
    label: "Отпуск",
    code: "О",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/35 dark:text-amber-300",
  },
  {
    key: "sick",
    label: "Больничный",
    code: "Б",
    className: "bg-rose-100 text-rose-800 dark:bg-rose-900/35 dark:text-rose-300",
  },
];

const FUTURE_CLASS =
  "border border-dashed border-slate-300 text-slate-500 dark:border-th-higher dark:text-slate-400";

export const TimesheetTab = ({ employeeId }: { employeeId: number }) => {
  const [today] = useState(() => dayjs());
  const days = buildDemoTimesheet(employeeId, today);
  const month = today.toDate().toLocaleDateString("ru-RU", { month: "long" });

  return (
    <div className="space-y-4">
      <NoBackendNote>
        Это пример, а не настоящий табель сотрудника: отметки придуманы, чтобы показать вид
        раздела.
      </NoBackendNote>

      <h2 className="text-sm font-semibold text-slate-800 first-letter:uppercase dark:text-slate-100">
        {month} {today.year()} — пример
      </h2>

      <ul className="flex flex-wrap gap-2">
        {MARKS.map(({ key, label, className }) => (
          <li key={key} className={cn("rounded-full px-2.5 py-1 text-xs font-medium", className)}>
            {label}: {days.filter((day) => day.mark === key).length}
          </li>
        ))}
      </ul>

      <ol className="flex flex-wrap gap-1.5">
        {days.map(({ day, mark }) => {
          const meta = MARKS.find((item) => item.key === mark);
          return (
            <li
              key={day}
              className={cn(
                "flex size-10 flex-col items-center justify-center rounded-lg text-[11px] font-medium leading-[14px] tabular-nums",
                meta?.className ?? FUTURE_CLASS,
              )}
            >
              {day}
              {meta && (
                <>
                  <span aria-hidden>{meta.code}</span>
                  <span className="sr-only">{meta.label}</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};
