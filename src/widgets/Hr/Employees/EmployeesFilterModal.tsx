import { useMemo, useState, type FormEvent } from "react";
import { Funnel, RotateCcw } from "lucide-react";
import { HrDialog } from "../common";
import {
  applyEmployeesFilters,
  EMPTY_EMPLOYEES_FILTERS,
  hasCurrencies,
  hasHireDates,
  type IEmployeesFilters,
} from "./filters";
import type { IEmployee } from "./model";
import { PeopleSection, SalarySection, StructureSection } from "./employeesFilterModal/FilterSections";
import {
  buildStructureOptions,
  changeOrganization,
  getFilterErrors,
  withoutCurrency,
  withoutHireFilters,
} from "./employeesFilterModal/lib";

interface IProps {
  employees: IEmployee[];
  filters: IEmployeesFilters;
  onApply: (next: IEmployeesFilters) => void;
  onClose: () => void;
}

/** Окно отбора: правит черновик, список меняется только после подтверждения. */
export const EmployeesFilterModal = ({ employees, filters, onApply, onClose }: IProps) => {
  const [rawDraft, setRawDraft] = useState(filters);
  const isHireDateMissing = !hasHireDates(employees);
  const isCurrencyMissing = !hasCurrencies(employees);

  // Отбор по дате приёма или валюте мог прийти из старой ссылки: поля выключены, и
  // убрать его вручную нельзя. Пока сотрудники грузятся, судить о данных рано — не трогаем.
  const draft = useMemo(() => {
    if (employees.length === 0) return rawDraft;
    const withHire = isHireDateMissing ? withoutHireFilters(rawDraft) : rawDraft;
    return isCurrencyMissing ? withoutCurrency(withHire) : withHire;
  }, [employees, isHireDateMissing, isCurrencyMissing, rawDraft]);
  const options = useMemo(() => buildStructureOptions(employees, draft), [employees, draft]);
  const found = useMemo(() => applyEmployeesFilters(employees, draft).length, [employees, draft]);
  const errors = getFilterErrors(draft);
  const isValid = !errors.hired && !errors.salary;

  const handleChange = (patch: Partial<IEmployeesFilters>) =>
    setRawDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isValid) onApply(draft);
  };

  return (
    <HrDialog label="Фильтры сотрудников" onClose={onClose}>
      <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col">
        <header className="shrink-0 border-b border-zinc-200 bg-gradient-to-br from-th-accent-100/80 to-transparent px-4 py-4 sm:px-6 sm:py-5 dark:border-th-high dark:from-th-accent-950/60">
          <span className="grid size-11 place-items-center rounded-full bg-th-accent-100 text-th-accent-600 dark:bg-th-accent-900/50 dark:text-th-accent-300">
            <Funnel size={18} aria-hidden />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
            Фильтры сотрудников
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Соберите нужную команду. Изменения применятся только после подтверждения.
          </p>
        </header>

        <div className="min-h-0 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          <StructureSection
            draft={draft}
            options={options}
            onChange={handleChange}
            onOrganization={(organization) =>
              handleChange(changeOrganization(employees, organization, draft.department))
            }
          />
          <PeopleSection
            draft={draft}
            isHireDateMissing={isHireDateMissing}
            error={errors.hired}
            onChange={handleChange}
          />
          <SalarySection
            draft={draft}
            isCurrencyMissing={isCurrencyMissing}
            isHireDateMissing={isHireDateMissing}
            error={errors.salary}
            onChange={handleChange}
          />
        </div>

        <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t border-zinc-200 px-4 py-3 sm:px-6 sm:py-4 dark:border-th-high">
          <p
            aria-live="polite"
            className="w-full text-sm text-slate-500 sm:mr-auto sm:w-auto dark:text-slate-400"
          >
            Найдено{" "}
            <b className="font-semibold text-slate-800 tabular-nums dark:text-slate-100">{found}</b>{" "}
            из <span className="tabular-nums">{employees.length}</span>
          </p>
          <button
            type="button"
            onClick={() => setRawDraft(EMPTY_EMPLOYEES_FILTERS)}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-medium text-slate-700 outline-th-accent-500 transition-colors hover:bg-slate-500/10 focus-visible:outline-2 sm:px-4 dark:text-slate-200"
          >
            <RotateCcw size={15} aria-hidden />
            Сбросить
          </button>
          <button
            type="submit"
            disabled={!isValid}
            className="h-9 flex-1 cursor-pointer whitespace-nowrap rounded-xl bg-th-accent-600 px-4 text-sm font-semibold text-white outline-offset-2 outline-th-accent-500 transition-colors hover:bg-th-accent-700 focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-th-accent-600 sm:flex-none"
          >
            Показать сотрудников
          </button>
        </footer>
      </form>
    </HrDialog>
  );
};
