import { lazy, Suspense, useState } from "react";
import { cn, pickUrlOption, useUrlSearchText, useUrlState } from "@shared/lib";
import { getPeriod } from "../../lib";
import { dateKey } from "../../calendar";
import { useTimesheetData } from "../../api/useTimesheetData";
import { MONTH_NAMES, REGISTRY_VIEWS } from "../../model";
import { DataState } from "../common/DataState";
import { HOVER, MUTED, SURFACE, TEXT } from "../common/classes";
import { CreatePeriodModal } from "./CreatePeriodModal";
import { MonthCard } from "./MonthCard";
import { MonthTable } from "./MonthTable";
import { RegistryToolbar } from "./RegistryToolbar";

const AnalyticsModal = lazy(() =>
  import("../analytics/AnalyticsModal").then((m) => ({ default: m.AnalyticsModal })),
);

const URL_DEFAULTS = { year: "", view: "cards", search: "" };
const YEARS_AROUND = [1, 0, -1];

interface IProps {
  onOpen: (month: string) => void;
  onOpenSettings: () => void;
}

export const TimesheetRegistry = ({ onOpen, onOpenSettings }: IProps) => {
  const [urlState, setUrlState] = useUrlState(URL_DEFAULTS);
  const [search, setSearch] = useUrlSearchText(urlState.search, (value) =>
    setUrlState({ search: value }),
  );
  const [isCreating, setIsCreating] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = YEARS_AROUND.map((offset) => currentYear + offset);
  const year = years.find((item) => String(item) === urlState.year) ?? currentYear;
  const view = pickUrlOption(urlState.view, REGISTRY_VIEWS, "cards");
  const query = search.trim().toLowerCase();

  // Будущие месяцы не запрашиваем: отметок в них ещё нет, а запрос идёт на каждый месяц.
  const today = new Date();
  const currentMonth = dateKey(today.getFullYear(), today.getMonth() + 1, 1).slice(0, 7);
  const months = MONTH_NAMES.map((_, index) => dateKey(year, index + 1, 1).slice(0, 7));
  const data = useTimesheetData(months.filter((month) => month <= currentMonth));

  // Список созданных месяцев бэкенд не отдаёт: табель есть у каждого месяца года.
  const periods = months.map((month, index) =>
    getPeriod(data.rowsByMonth.get(month) ?? [], year, index + 1),
  );
  const visible = periods.filter(
    (period) =>
      !query ||
      [period.title, ...period.units.map((unit) => unit.title)].some((title) =>
        title.toLowerCase().includes(query),
      ),
  );

  return (
    <div className="ts-scope">
      <RegistryToolbar
        organization={data.organization}
        view={view}
        onViewChange={(next) => setUrlState({ view: next })}
        search={search}
        onSearchChange={setSearch}
        onCreate={() => setIsCreating(true)}
        onOpenAnalytics={() => setIsAnalyticsOpen(true)}
        onOpenSettings={onOpenSettings}
      />

      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className={cn("text-2xl font-semibold tracking-tight", TEXT)}>Табель</h2>
        <div role="group" aria-label="Год" className="flex flex-wrap gap-1.5">
          {years.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === year}
              onClick={() => setUrlState({ year: item === currentYear ? "" : String(item) })}
              className={cn(
                "rounded-full border px-3.5 py-1 text-sm font-medium transition-colors",
                item === year
                  ? "border-th-accent-700 bg-th-accent-700 text-white"
                  : cn(
                      "ui-glass-soft border-zinc-200 bg-white text-zinc-700 dark:border-th-high/50 dark:bg-th-raised dark:text-slate-300",
                      HOVER,
                    ),
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <DataState data={data}>
        {visible.length === 0 && (
          <div
            className={cn(SURFACE, "mt-6 rounded-3xl border-dashed px-6 py-16 text-center")}
          >
            <p className={cn("text-base font-semibold", TEXT)}>
              Под выбранные условия ничего не подходит
            </p>
            <p className={cn("mt-1 text-sm", MUTED)}>Измените поиск.</p>
          </div>
        )}
        {visible.length > 0 && view === "list" && <MonthTable periods={visible} onOpen={onOpen} />}
        {visible.length > 0 && view === "cards" && (
          <ul className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((period) => (
              <li key={period.key}>
                <MonthCard period={period} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        )}
      </DataState>

      {isCreating && <CreatePeriodModal onClose={() => setIsCreating(false)} />}
      {isAnalyticsOpen && (
        <Suspense fallback={null}>
          <AnalyticsModal year={year} data={data} onClose={() => setIsAnalyticsOpen(false)} />
        </Suspense>
      )}
    </div>
  );
};
