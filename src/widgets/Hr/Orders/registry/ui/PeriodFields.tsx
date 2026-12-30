import { type FocusEvent, useId, useState } from "react";
import { cn } from "@shared/lib";
import { FIELD_CLASS, HINT_CLASS, LABEL_CLASS } from "../../../Settings/common";
import { formatPeriod, isPeriodReversed } from "../lib";
import { type IPeriod, MAX_ORDER_DAY, MIN_ORDER_DAY } from "../model";

interface IDayFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  describedBy?: string;
}

const DayField = ({ label, value, onChange, describedBy }: IDayFieldProps) => {
  const id = useId();
  // Год набирают по цифре: «0202» показываем в поле, но в отбор ещё не отдаём.
  const [draft, setDraft] = useState<string | null>(null);

  const handleChange = (next: string) => {
    const isFinished = next === "" || next >= MIN_ORDER_DAY;
    setDraft(isFinished ? null : next);
    if (isFinished) onChange(next);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setDraft(null);
    // Недописанную дату React не видит и сам из поля не уберёт.
    if (event.currentTarget.validity.badInput) event.currentTarget.value = value;
  };

  return (
    <div className="min-w-0">
      <label htmlFor={id} className={cn(LABEL_CLASS, "mb-1 block")}>
        {label}
      </label>
      <input
        id={id}
        type="date"
        min={MIN_ORDER_DAY}
        max={MAX_ORDER_DAY}
        value={draft ?? value}
        onChange={(event) => handleChange(event.target.value)}
        onBlur={handleBlur}
        aria-describedby={describedBy}
        className={cn(FIELD_CLASS, "h-9 px-2 text-xs tabular-nums dark:[color-scheme:dark]")}
      />
    </div>
  );
};

interface IProps {
  period: IPeriod;
  onChange: (patch: Partial<IPeriod>) => void;
}

/** Даты приказов «с» и «по»; любую границу можно не задавать. */
export const PeriodFields = ({ period, onChange }: IProps) => {
  const hintId = useId();
  const isReversed = isPeriodReversed(period);
  const describedBy = isReversed ? hintId : undefined;
  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5">
        <DayField
          label="С даты"
          value={period.from}
          onChange={(from) => onChange({ from })}
          describedBy={describedBy}
        />
        <DayField
          label="По дату"
          value={period.to}
          onChange={(to) => onChange({ to })}
          describedBy={describedBy}
        />
      </div>
      <p id={hintId} role="status" className={cn(HINT_CLASS, isReversed && "mt-1.5")}>
        {isReversed && `Даты указаны наоборот — показаны приказы за ${formatPeriod(period)}.`}
      </p>
    </div>
  );
};
