import { useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Settings } from "lucide-react";
import { cn, useUrlState } from "@shared/lib";
import type { IWorkCalendar } from "../../calendar";
import { HOVER, INK, MUTED, SURFACE, TEXT } from "../common/classes";
import { DayEditor } from "./DayEditor";
import { SpecialDays } from "./SpecialDays";
import { WorkWeek } from "./WorkWeek";
import { YearCalendar } from "./YearCalendar";

const URL_DEFAULTS = { calendarYear: "" };
const MIN_YEAR = 2000;
const MAX_YEAR = 2100;
const RULES = [
  "Новый табель месяца сразу заполняется по календарю: «И» в выходные и праздники, часы в рабочие дни.",
  "«Массовое заполнение → По календарю» учитывает праздники, переносы и сокращённые дни.",
  "Рабочие дни, норма часов и аналитика считаются по этому календарю.",
  "Уже заполненные и подписанные табели не меняются сами — отметки в них остаются прежними.",
];
const BOX =
  "ui-glass-soft rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-th-high/50 dark:bg-th-raised";
const YEAR_BUTTON = cn("grid size-8 place-items-center rounded-lg disabled:opacity-40", HOVER);

interface IProps {
  calendar: IWorkCalendar;
  onBack: () => void;
}

export const TimesheetSettings = ({ calendar, onBack }: IProps) => {
  const [urlState, setUrlState] = useUrlState(URL_DEFAULTS);
  const [editingDay, setEditingDay] = useState<string | null>(null);
  const parsed = Number(urlState.calendarYear);
  const isYear = Number.isInteger(parsed) && parsed >= MIN_YEAR && parsed <= MAX_YEAR;
  const year = isYear ? parsed : new Date().getFullYear();
  const setYear = (next: number) => setUrlState({ calendarYear: String(next) });

  return (
    <div className={cn("ts-scope", TEXT)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="button"
          aria-label="Назад к табелям"
          onClick={() => {
            setUrlState({ calendarYear: "" });
            onBack();
          }}
          className={cn(BOX, "grid size-9 place-items-center", HOVER)}
        >
          <ArrowLeft className="size-4" />
        </button>
        <span className={cn("grid size-9 place-items-center rounded-xl bg-th-accent-500/10", INK)}>
          <Settings className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">Настройки табеля</h1>
          <p className={cn("text-sm", MUTED)}>
            Рабочая неделя, праздники, переносы и сокращённые дни — для руководителя отдела кадров.
          </p>
        </div>
        <div role="group" aria-label="Год календаря" className={cn(BOX, "flex items-center gap-1 p-1")}>
          <button
            type="button"
            aria-label="Предыдущий год"
            disabled={year <= MIN_YEAR}
            onClick={() => setYear(year - 1)}
            className={YEAR_BUTTON}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-14 text-center text-base font-semibold tabular-nums">{year}</span>
          <button
            type="button"
            aria-label="Следующий год"
            disabled={year >= MAX_YEAR}
            onClick={() => setYear(year + 1)}
            className={YEAR_BUTTON}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-5">
          <WorkWeek calendar={calendar} />
          <YearCalendar year={year} calendar={calendar} onDayClick={setEditingDay} />
        </div>
        <aside className="space-y-5">
          <SpecialDays year={year} calendar={calendar} onDayClick={setEditingDay} />
          <section
            aria-label="Как применяются настройки"
            className={cn(SURFACE, "rounded-3xl p-5 text-sm", MUTED)}
          >
            <h2 className={cn("text-base font-semibold", TEXT)}>Как это работает</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
      {editingDay && (
        <DayEditor
          key={editingDay}
          day={editingDay}
          calendar={calendar}
          onClose={() => setEditingDay(null)}
        />
      )}
    </div>
  );
};
