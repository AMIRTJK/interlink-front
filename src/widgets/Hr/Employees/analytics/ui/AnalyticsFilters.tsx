import { RotateCcw, Search, X } from "lucide-react";
import { HrSelect } from "../../../common";
import type { IEmployee } from "../../model";
import { ALL, buildFilterOptions, type IEmployeesFilters } from "../../filters";
import { buildHireYearOptions, buildStatusOptions, withAll } from "../lib/filterOptions";
import { MoreFilters } from "./MoreFilters";
import { TextField } from "./TextField";

interface IProps {
  employees: IEmployee[];
  selectedCount: number;
  filters: IEmployeesFilters;
  onPatch: (patch: Partial<IEmployeesFilters>) => void;
  search: string;
  onSearch: (search: string) => void;
  isHireDemo: boolean;
  isCurrencyKnown: boolean;
  canApplyListFilters: boolean;
  onApplyListFilters: () => void;
  canReset: boolean;
  onReset: () => void;
}

const LINK_CLASS =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 outline-th-accent-500 transition-colors enabled:hover:bg-slate-500/10 enabled:hover:text-th-accent-700 focus-visible:outline-2 disabled:cursor-default disabled:opacity-50 dark:text-slate-300 dark:enabled:hover:text-th-accent-300";

const countMoreFilters = (filters: IEmployeesFilters) =>
  [
    filters.gender !== ALL,
    filters.age !== ALL,
    filters.tenure !== ALL,
    filters.hiredFrom || filters.hiredTo,
    filters.currency !== ALL,
    filters.salaryMin || filters.salaryMax,
  ].filter(Boolean).length;

export const AnalyticsFilters = ({
  employees,
  selectedCount,
  filters,
  onPatch,
  search,
  onSearch,
  isHireDemo,
  isCurrencyKnown,
  canApplyListFilters,
  onApplyListFilters,
  canReset,
  onReset,
}: IProps) => {
  const { organizations, departments, positions } = buildFilterOptions(employees);
  // Своего поля у организации здесь нет: она приходит только с фильтрами списка.
  const organization = organizations.find(({ value }) => value === filters.organization);

  return (
    <section
      aria-label="Фильтры аналитики"
      className="hr-analytics__no-print ui-glass-soft rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-th-high dark:bg-th-raised"
    >
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto]">
        <TextField
          label="Поиск по имени"
          value={search}
          onChange={onSearch}
          placeholder="Имя сотрудника"
          prefix={<Search size={14} className="mr-1 text-slate-400" aria-hidden />}
        />
        <HrSelect
          label="Подразделение"
          value={filters.department}
          options={withAll(departments, filters.department)}
          onChange={(department) => onPatch({ department })}
        />
        <HrSelect
          label="Должность"
          value={filters.position}
          options={withAll(positions, filters.position)}
          onChange={(position) => onPatch({ position })}
        />
        <HrSelect
          label="Статус"
          value={filters.status}
          options={withAll(buildStatusOptions(employees), filters.status)}
          onChange={(status) => onPatch({ status })}
        />
        <div className="sm:col-span-2 lg:col-span-1">
          <MoreFilters
            activeCount={countMoreFilters(filters)}
            filters={filters}
            onPatch={onPatch}
            hireYears={buildHireYearOptions(employees)}
            isHireDemo={isHireDemo}
            isCurrencyKnown={isCurrencyKnown}
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-2.5 dark:border-th-high">
        <span
          aria-live="polite"
          className="rounded-full bg-th-accent-100 px-2.5 py-1 text-xs font-medium text-th-accent-800 dark:bg-th-accent-900/60 dark:text-th-accent-200"
        >
          Показано: {selectedCount} из {employees.length}
        </span>
        {filters.organization !== ALL && (
          <button
            type="button"
            aria-label="Снять отбор по организации"
            onClick={() => onPatch({ organization: ALL })}
            className="inline-flex min-w-0 max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-slate-600 outline-th-accent-500 transition-colors hover:border-th-accent-400 focus-visible:outline-2 dark:border-th-high dark:text-slate-300"
          >
            <span className="truncate">{organization?.label ?? "Другая организация"}</span>
            <X size={12} className="shrink-0" aria-hidden />
          </button>
        )}
        <div className="ml-auto flex flex-wrap items-center">
          <button
            type="button"
            disabled={!canApplyListFilters}
            onClick={onApplyListFilters}
            className={LINK_CLASS}
          >
            Применить фильтры списка
          </button>
          <button type="button" disabled={!canReset} onClick={onReset} className={LINK_CLASS}>
            <RotateCcw size={13} aria-hidden />
            Сбросить фильтры
          </button>
        </div>
      </div>
    </section>
  );
};
