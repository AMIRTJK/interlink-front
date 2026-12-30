import { Mail, Phone } from "lucide-react";
import { FormItem, IconInput, PhoneInput, SectionTitle } from "../inputs";
import type { ISectionProps } from "./model";

export const ContactsSection = ({ values, errors, onChange }: ISectionProps) => (
  <section>
    <SectionTitle icon={<Phone size={13} />}>Контакты</SectionTitle>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-3">
      <FormItem label="Корпоративный Email" error={errors.corporate_email}>
        <IconInput placeholder="user@corp.ru" icon={<Mail size={14} />} value={values.corporate_email} onChange={(e) => onChange("corporate_email", e.target.value)} hasError={!!errors.corporate_email} />
      </FormItem>
      <FormItem label="Корпоративный телефон" error={errors.corporate_phone}>
        <PhoneInput placeholder="900000000" value={values.corporate_phone} onChange={(v) => onChange("corporate_phone", v)} hasError={!!errors.corporate_phone} />
      </FormItem>
      <FormItem label="Персональный email" error={errors.personal_email}>
        <IconInput placeholder="user@gmail.com" icon={<Mail size={14} />} value={values.personal_email} onChange={(e) => onChange("personal_email", e.target.value)} hasError={!!errors.personal_email} />
      </FormItem>
      <FormItem label="Персональный телефон" error={errors.personal_phone}>
        <PhoneInput placeholder="900000000" value={values.personal_phone} onChange={(v) => { onChange("personal_phone", v); onChange("phone", v); }} hasError={!!errors.personal_phone} />
      </FormItem>
    </div>
  </section>
);
