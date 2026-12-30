import type { ReactNode } from "react";
import { Building2, Users, type LucideIcon } from "lucide-react";
import { HrSelect, type IHrOption, NoBackendNote } from "../../common";
import type { IEmployeesFilters } from "../filters";
import { FilterInput } from "./FilterInput";
import {
  AGE_SELECT_OPTIONS,
  CURRENCY_SELECT_OPTIONS,
  GENDER_SELECT_OPTIONS,
  getSortOptions,
  parseSalaryInput,
  STATUS_SELECT_OPTIONS,
  TENURE_SELECT_OPTIONS,
} from "./lib";

interface ISectionProps {
  draft: IEmployeesFilters;
  onChange: (patch: Partial<IEmployeesFilters>) => void;
}

interface IStructureProps extends ISectionProps {
  options: Record<"organizations" | "departments" | "positions", IHrOption[]>;
  onOrganization: (organization: string) => void;
}

interface IPeopleProps extends ISectionProps {
  isHireDateMissing: boolean;
  error: string;
}

interface ISalaryProps extends ISectionProps {
  isCurrencyMissing: boolean;
  isHireDateMissing: boolean;
  error: string;
}

const SectionTitle = ({ icon: Icon, children }: { icon?: LucideIcon; children: ReactNode }) => (
  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
    {Icon && (
      <Icon size={16} className="shrink-0 text-th-accent-600 dark:text-th-accent-400" aria-hidden />
    )}
    {children}
  </h3>
);

export const StructureSection = ({ draft, options, onChange, onOrganization }: IStructureProps) => (
  <section>
    <SectionTitle icon={Building2}>Работа и структура</SectionTitle>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <HrSelect
        label="Организация"
        value={draft.organization}
        options={options.organizations}
        onChange={onOrganization}
      />
      <HrSelect
        label="Подразделение"
        value={draft.department}
        options={options.departments}
        onChange={(department) => onChange({ department })}
      />
      <HrSelect
        label="Должность"
        value={draft.position}
        options={options.positions}
        onChange={(position) => onChange({ position })}
      />
      <HrSelect
        label="Статус"
        value={draft.status}
        options={STATUS_SELECT_OPTIONS}
        onChange={(status) => onChange({ status })}
      />
    </div>
  </section>
);

export const PeopleSection = ({ draft, isHireDateMissing, error, onChange }: IPeopleProps) => (
  <section className="rounded-2xl bg-slate-500/[0.07] p-3 sm:p-4 dark:bg-th-base/50">
    <SectionTitle icon={Users}>Люди и даты</SectionTitle>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
      <HrSelect
        label="Пол"
        value={draft.gender}
        options={GENDER_SELECT_OPTIONS}
        onChange={(gender) => onChange({ gender })}
        className="sm:col-span-2"
      />
      <HrSelect
        label="Возраст"
        value={draft.age}
        options={AGE_SELECT_OPTIONS}
        onChange={(age) => onChange({ age })}
        className="sm:col-span-2"
      />
      <HrSelect
        label="Стаж"
        value={draft.tenure}
        options={TENURE_SELECT_OPTIONS}
        onChange={(tenure) => onChange({ tenure })}
        disabled={isHireDateMissing}
        className="sm:col-span-2"
      />
      <FilterInput
        label="Принят с"
        type="date"
        value={draft.hiredFrom}
        onChange={(hiredFrom) => onChange({ hiredFrom })}
        disabled={isHireDateMissing}
        isInvalid={error !== ""}
        className="sm:col-span-3"
      />
      <FilterInput
        label="Принят до"
        type="date"
        value={draft.hiredTo}
        onChange={(hiredTo) => onChange({ hiredTo })}
        disabled={isHireDateMissing}
        isInvalid={error !== ""}
        error={error}
        className="sm:col-span-3"
      />
    </div>
    {isHireDateMissing && (
      <NoBackendNote className="mt-3">
        Дата приёма на работу ещё не приходит с сервера, поэтому «Стаж» и «Принят с / до» недоступны.
      </NoBackendNote>
    )}
  </section>
);

export const SalarySection = ({
  draft,
  isCurrencyMissing,
  isHireDateMissing,
  error,
  onChange,
}: ISalaryProps) => {
  const handleSalary = (key: "salaryMin" | "salaryMax", text: string) => {
    const value = parseSalaryInput(text);
    if (value !== null) onChange({ [key]: value });
  };

  return (
    <section>
      <SectionTitle>Оклад и порядок списка</SectionTitle>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FilterInput
          label="Оклад от"
          value={draft.salaryMin}
          onChange={(text) => handleSalary("salaryMin", text)}
          placeholder="0"
          isInvalid={error !== ""}
        />
        <FilterInput
          label="Оклад до"
          value={draft.salaryMax}
          onChange={(text) => handleSalary("salaryMax", text)}
          placeholder="Без ограничения"
          isInvalid={error !== ""}
          error={error}
        />
        <HrSelect
          label="Валюта"
          note={isCurrencyMissing && <NoBackendNote isCompact />}
          value={draft.currency}
          options={CURRENCY_SELECT_OPTIONS}
          onChange={(currency) => onChange({ currency })}
          disabled={isCurrencyMissing}
        />
        <HrSelect
          label="Сортировка"
          value={draft.sort}
          options={getSortOptions(isHireDateMissing, draft.sort)}
          onChange={(sort) => onChange({ sort })}
          className="sm:col-span-3"
        />
      </div>
    </section>
  );
};
