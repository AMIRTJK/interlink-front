import { Button } from "antd";
import { Copy, Trash2 } from "lucide-react";
import { cn } from "@shared/lib";
import { CALENDAR_KIND_META, getHolidaysToCopy, type IWorkCalendar } from "../../calendar";
import { formatHours, showNotReady } from "../../lib";
import { LINE, MUTED, SURFACE, TEXT } from "../common/classes";
import { DAY_STATE_META, formatDay } from "./dayStates";

interface IProps {
  year: number;
  calendar: IWorkCalendar;
  onDayClick: (day: string) => void;
}

export const SpecialDays = ({ year, calendar, onDayClick }: IProps) => {
  const days = [...calendar.days.values()].filter((item) => item.day.startsWith(`${year}-`));
  const holidays = getHolidaysToCopy(calendar, year);

  return (
    <section
      aria-label="Праздники и особые дни"
      className={cn(SURFACE, "rounded-3xl p-5 shadow-xs", TEXT)}
    >
      <h2 className="text-base font-semibold">Праздники и особые дни</h2>
      <p className={cn("mt-0.5 text-sm", MUTED)}>Все отмеченные дни {year} года.</p>
      {holidays.length > 0 && (
        <Button
          block
          className="mt-3"
          icon={<Copy className="size-4" />}
          onClick={() => showNotReady("Перенос праздников")}
        >
          Перенести праздники из {year - 1} ({holidays.length})
        </Button>
      )}
      {days.length === 0 && (
        <p
          className={cn(
            "mt-4 rounded-2xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm dark:border-th-high",
            MUTED,
          )}
        >
          Особых дней пока нет. Нажмите на день в календаре.
        </p>
      )}
      <ul className="mt-4 space-y-1.5">
        {days.map((item) => (
          <li
            key={item.day}
            className={cn(
              "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border px-3 py-2",
              LINE,
            )}
          >
            <button type="button" className="min-w-0 text-left" onClick={() => onDayClick(item.day)}>
              <span className="flex items-center gap-2 text-sm font-medium">
                <span
                  className={cn("size-2.5 shrink-0 rounded-sm", DAY_STATE_META[item.kind].className)}
                />
                <span className="truncate">{item.title || CALENDAR_KIND_META[item.kind].label}</span>
              </span>
              <span className={cn("block truncate text-xs", MUTED)}>
                {formatDay(item.day)} · {DAY_STATE_META[item.kind].label}
                {item.kind === "short" && item.hours ? ` · ${formatHours(item.hours)} ч` : ""}
              </span>
            </button>
            <button
              type="button"
              aria-label={`Удалить: ${formatDay(item.day)}`}
              onClick={() => showNotReady("Удаление дня")}
              className={cn("grid size-8 place-items-center rounded-lg hover:text-red-500", MUTED)}
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
