import { KeyRound } from "lucide-react";
import { If } from "@shared/ui";
import { FormItem, PasswordInput, PhoneInput, SectionTitle } from "../inputs";
import type { ISectionProps } from "./model";

interface IProps extends ISectionProps {
  isEdit: boolean;
}

export const AuthSection = ({ values, errors, onChange, isEdit }: IProps) => (
  <section>
    <SectionTitle icon={<KeyRound size={13} />}>Авторизация</SectionTitle>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-3">
      <FormItem label="Логин" error={errors.phone} required>
        <PhoneInput placeholder="Заполнится из перс. телефона" value={values.phone} readOnly hasError={!!errors.phone} />
      </FormItem>
      <If is={!isEdit}>
        <FormItem label="Пароль" error={errors.password} required>
          <PasswordInput placeholder="Введите пароль" value={values.password} onChange={(e) => onChange("password", e.target.value)} hasError={!!errors.password} />
        </FormItem>
      </If>
    </div>
  </section>
);
