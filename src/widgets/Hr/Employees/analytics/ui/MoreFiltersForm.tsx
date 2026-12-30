import { HrSelect, type IHrOption, NoBackendNote } from "../../../common";
import {
  AGE_RANGES,
  CURRENCY_OPTIONS,
  GENDER_OPTIONS,
  type IEmployeesFilters,
  TENURE_RANGES,
} from "../../filters";
import { describePeriod, periodToYear, withAll, yearToPeriod } from "../lib/filterOptions";
import { TextField } from "./TextField";

export interface IMoreFiltersProps {
  filters: IEmployeesFilters;
  onPatch: (patch: Partial<IEmployeesFilters>) => void;
  hireYears: IHrOption[];
  /** Дат приёма от API нет: отбор по стажу и году приёма выключен. */
  isHireDemo: boolean;
  /** Без валют от API отбор по ним выключен. */
  isCurrencyKnown: boolean;
}

const NOTE = <NoBackendNote isCompact />;

const onlyDigits = (value: string) => value.replace(/\D/g, "");

const buildYearOptions = (years: IHrOption[], filters: IEmployeesFilters) => {
  const value = periodToYear(filters);
  const isPeriod = value.includes("/");
  return withAll(isPeriod ? [...years, { value, label: describePeriod(filters) }] : years, value);
};

export const MoreFiltersForm = ({
  filters,
  onPatch,
  hireYears,
  isHireDemo,
  isCurrencyKnown,
}: IMoreFiltersProps) => {
  const { gender, age, tenure, currency, salaryMin, salaryMax } = filters;
  const isRangeInverted =
    salaryMin !== "" && salaryMax !== "" && Number(salaryMin) > Number(salaryMax);

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
        Дополнительные фильтры
      </p>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <HrSelect
          label="Пол"
          value={gender}
          options={withAll(GENDER_OPTIONS, gender)}
          onChange={(value) => onPatch({ gender: value })}
        />
        <HrSelect
          label="Возраст"
          value={age}
          options={withAll(AGE_RANGES, age)}
          onChange={(value) => onPatch({ age: value })}
        />
        <HrSelect
          label="Стаж"
          note={isHireDemo && NOTE}
          disabled={isHireDemo}
          value={tenure}
          options={withAll(TENURE_RANGES, tenure)}
          onChange={(value) => onPatch({ tenure: value })}
        />
        <HrSelect
          label="Год приёма"
          note={isHireDemo && NOTE}
          disabled={isHireDemo}
          value={periodToYear(filters)}
          options={buildYearOptions(hireYears, filters)}
          onChange={(value) => {
            if (!value.includes("/")) onPatch(yearToPeriod(value));
          }}
        />
      </div>
      <div className="space-y-3 border-t border-zinc-200 pt-3 dark:border-th-high">
        <HrSelect
          label="Валюта оклада"
          note={!isCurrencyKnown && NOTE}
          disabled={!isCurrencyKnown}
          value={currency}
          options={withAll(CURRENCY_OPTIONS, currency)}
          onChange={(value) => onPatch({ currency: value })}
        />
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          <TextField
            label="Оклад от"
            value={salaryMin}
            onChange={(value) => onPatch({ salaryMin: onlyDigits(value) })}
            placeholder="0"
            inputMode="numeric"
          />
          <TextField
            label="Оклад до"
            value={salaryMax}
            onChange={(value) => onPatch({ salaryMax: onlyDigits(value) })}
            placeholder="Без ограничения"
            inputMode="numeric"
          />
        </div>
        {isRangeInverted && (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            «Оклад от» больше, чем «Оклад до».
          </p>
        )}
        <p className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">
          Границы оклада включаются. Неизвестные значения не входят в выбранный диапазон.
          {isCurrencyKnown &&
            " Границы — в валюте самого оклада, поэтому выберите и валюту: пересчёта между ними нет."}
        </p>
      </div>
    </div>
  );
};
