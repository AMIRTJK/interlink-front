import { useRef } from "react";
import { X } from "lucide-react";
import { buildFilterChips, type IFilterChip, resetKeepingSort } from "./filterChips";
import { hasActiveFilters, type IEmployeesFilters } from "./filters";
import type { IEmployee } from "./model";

interface IProps {
  employees: IEmployee[];
  filters: IEmployeesFilters;
  onChange: (next: IEmployeesFilters) => void;
}

const CHIP_CLASS =
  "inline-flex h-8 max-w-full items-center gap-1 rounded-full border border-th-accent-200 bg-th-accent-50 pl-3 pr-1 text-xs text-slate-600 dark:border-th-accent-800/60 dark:bg-th-accent-950/50 dark:text-slate-300";

/** Применённые фильтры под панелью кнопок; каждый снимается отдельно. */
export const AppliedFilters = ({ employees, filters, onChange }: IProps) => {
  const groupRef = useRef<HTMLDivElement>(null);
  const chips = hasActiveFilters(filters) ? buildFilterChips(employees, filters) : [];

  const focusGroup = () => groupRef.current?.focus({ preventScroll: true });

  // Нажатая кнопка исчезнет вместе с чипом, и фокус упал бы в body — уводим его заранее.
  const handleRemove = ({ reset }: IFilterChip, index: number) => {
    const buttons = groupRef.current?.querySelectorAll<HTMLButtonElement>("[data-chip-remove]");
    const neighbour = buttons?.[index + 1] ?? buttons?.[index - 1];
    if (neighbour) neighbour.focus();
    else focusGroup();
    onChange({ ...filters, ...reset });
  };

  const handleResetAll = () => {
    focusGroup();
    onChange(resetKeepingSort(filters));
  };

  // Пустой контейнер остаётся в разметке невидимым: на нём стоит фокус после
  // снятия последнего фильтра.
  return (
    <div
      ref={groupRef}
      role="group"
      tabIndex={-1}
      aria-label={chips.length > 0 ? "Применённые фильтры" : "Фильтры не применены"}
      className={
        chips.length > 0
          ? "flex flex-wrap items-center justify-center gap-2 outline-none"
          : "sr-only"
      }
    >
      {chips.map((chip, index) => (
        <span key={chip.key} className={CHIP_CLASS}>
          <span className="min-w-0 max-w-72 truncate">
            {chip.title}
            {chip.value && (
              <>
                {": "}
                <b className="font-semibold text-slate-800 dark:text-slate-100">{chip.value}</b>
              </>
            )}
          </span>
          <button
            type="button"
            data-chip-remove
            onClick={() => handleRemove(chip, index)}
            aria-label={`Убрать фильтр: ${[chip.title, chip.value].filter(Boolean).join(" ")}`}
            className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full text-slate-500 outline-th-accent-500 transition-colors hover:bg-th-accent-100 hover:text-th-accent-700 focus-visible:outline-2 dark:text-slate-400 dark:hover:bg-th-accent-900/60 dark:hover:text-th-accent-300"
          >
            <X size={13} aria-hidden />
          </button>
        </span>
      ))}
      {chips.length > 1 && (
        <button
          type="button"
          onClick={handleResetAll}
          className="h-8 cursor-pointer rounded-full px-3 text-xs font-medium text-th-accent-700 outline-th-accent-500 transition-colors hover:bg-th-accent-50 focus-visible:outline-2 dark:text-th-accent-300 dark:hover:bg-th-accent-950/50"
        >
          Сбросить все
        </button>
      )}
    </div>
  );
};
