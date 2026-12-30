import { currencySymbol } from "../lib/format";
import { SALARY_MODES, type TSalaryMode } from "../model";
import { PillTabs } from "./PillTabs";

interface IProps {
  mode: TSalaryMode;
  onMode: (mode: TSalaryMode) => void;
  /** Валюты окладов в выборке, самая частая — первой. */
  currencies: string[];
  currency: string;
  onCurrency: (currency: string) => void;
}

/** Под-вкладки карточки «Оклад»; переключатель валют — только когда их несколько. */
export const SalaryTabs = ({ mode, onMode, currencies, currency, onCurrency }: IProps) => (
  <div className="flex flex-wrap items-center gap-2">
    <PillTabs
      label="Какие оклады показать"
      items={SALARY_MODES}
      value={mode}
      onChange={onMode}
      isStretched
    />
    {currencies.length > 1 && (
      <PillTabs
        label="Валюта окладов"
        items={currencies.map((value) => ({ value, label: currencySymbol(value) }))}
        value={currency}
        onChange={onCurrency}
        isStretched
      />
    )}
  </div>
);
