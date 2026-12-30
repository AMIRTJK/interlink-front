import { useState } from "react";
import { Button, Input } from "antd";
import { cn } from "@shared/lib";
import { WEEKDAYS, type IWorkCalendar } from "../../calendar";
import { showNotReady } from "../../lib";
import { HOVER, LINE, MUTED, SURFACE, TEXT } from "../common/classes";

const DAYS_IN_WEEK = 7;

export const WorkWeek = ({ calendar }: { calendar: IWorkCalendar }) => {
  const [rest, setRest] = useState<number[]>([...calendar.weekendDays]);
  const [hours, setHours] = useState(String(calendar.workdayHours));
  const value = Number(hours.replace(",", "."));
  const hasWorkday = rest.length < DAYS_IN_WEEK;
  const isHoursValid = value > 0 && value <= 24;

  return (
    <section
      aria-label="Рабочая неделя"
      className={cn(SURFACE, "rounded-3xl p-5 shadow-xs", TEXT)}
    >
      <h2 className="text-base font-semibold">Рабочая неделя</h2>
      <p className={cn("mt-0.5 text-sm", MUTED)}>
        Выходные дни недели и продолжительность рабочего дня — действуют для всех месяцев.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-4">
        <div>
          <p className={cn("text-xs font-medium", MUTED)}>Выходные дни недели</p>
          <div role="group" aria-label="Выходные дни недели" className="mt-1.5 flex flex-wrap gap-1.5">
            {WEEKDAYS.map((weekday, index) => {
              const day = index + 1;
              const isRest = rest.includes(day);
              return (
                <button
                  key={weekday}
                  type="button"
                  aria-pressed={isRest}
                  aria-label={`${weekday} — ${isRest ? "выходной" : "рабочий"}`}
                  onClick={() =>
                    setRest(isRest ? rest.filter((item) => item !== day) : [...rest, day])
                  }
                  className={cn(
                    "grid h-10 w-11 place-items-center rounded-xl border text-sm font-semibold transition-colors",
                    isRest
                      ? "border-red-500/30 bg-red-500/10 text-red-600 hover:bg-red-500/20 dark:text-red-400"
                      : cn(LINE, HOVER),
                  )}
                >
                  {weekday}
                </button>
              );
            })}
          </div>
        </div>
        <div className="w-40">
          <p className={cn("mb-1.5 text-xs font-medium", MUTED)}>Часов в рабочем дне</p>
          <Input
            className="h-10"
            inputMode="decimal"
            aria-label="Часов в рабочем дне"
            status={isHoursValid ? undefined : "error"}
            value={hours}
            onChange={(event) => setHours(event.target.value)}
          />
        </div>
        <Button
          type="primary"
          className="h-10!"
          disabled={!hasWorkday || !isHoursValid}
          onClick={() => showNotReady("Настройки табеля")}
        >
          Сохранить
        </Button>
      </div>
      {!hasWorkday && (
        <p role="alert" className="mt-3 text-sm text-red-500">
          Оставьте хотя бы один рабочий день недели.
        </p>
      )}
    </section>
  );
};
