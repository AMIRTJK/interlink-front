import { CreditCard, Landmark, Wallet } from "lucide-react";
import type { IAdminUser } from "@entities/hr";
import { CustomSelect } from "../CustomSelect";
import { FormItem, IconInput, SectionTitle } from "../inputs";
import { getCurrencyOptions, type ISectionProps } from "./model";
import { PendingFieldNote } from "./PendingFieldNote";

interface IProps extends ISectionProps {
  employee?: IAdminUser | null;
}

export const FinanceSection = ({ values, errors, onChange, employee }: IProps) => (
  <section>
    <SectionTitle icon={<Landmark size={13} />}>Финансы</SectionTitle>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-3">
      <FormItem label="Оклад" error={errors.salary}>
        <IconInput type="number" min={0} placeholder="50000" icon={<Wallet size={14} />} value={values.salary} onChange={(e) => onChange("salary", e.target.value)} hasError={!!errors.salary} />
      </FormItem>
      <FormItem
        label="Валюта оклада"
        error={errors.salary_currency}
        note={employee?.salary_currency ? undefined : <PendingFieldNote />}
      >
        <CustomSelect options={getCurrencyOptions(values.salary_currency)} placeholder="Не указана" allowClear value={values.salary_currency} onChange={(v) => onChange("salary_currency", v)} hasError={!!errors.salary_currency} />
      </FormItem>
      <FormItem label="Зарплатный счёт" error={errors.bank_account} className="sm:col-span-2">
        <IconInput placeholder="40817810000000000000" maxLength={20} icon={<CreditCard size={14} />} value={values.bank_account} onChange={(e) => onChange("bank_account", e.target.value)} hasError={!!errors.bank_account} />
      </FormItem>
    </div>
  </section>
);
