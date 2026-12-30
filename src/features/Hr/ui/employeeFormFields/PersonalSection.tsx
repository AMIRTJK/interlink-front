import { CircleUserRound } from "lucide-react";
import { FormItem, IconInput, SectionTitle, SegmentControl, TextArea } from "../inputs";
import { CustomDatePicker } from "../CustomDatePicker";
import { BIO_MAX_LENGTH, GENDER_SEG, type ISectionProps } from "./model";

export const PersonalSection = ({ values, errors, onChange }: ISectionProps) => (
  <section>
    <SectionTitle icon={<CircleUserRound size={13} />}>Личные данные</SectionTitle>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3 gap-y-3">
      <FormItem label="Фамилия" error={errors.last_name} required>
        <IconInput placeholder="Иванов" value={values.last_name} onChange={(e) => onChange("last_name", e.target.value)} hasError={!!errors.last_name} />
      </FormItem>
      <FormItem label="Имя" error={errors.first_name} required>
        <IconInput placeholder="Александр" value={values.first_name} onChange={(e) => onChange("first_name", e.target.value)} hasError={!!errors.first_name} />
      </FormItem>
      <FormItem label="Отчество" error={errors.middle_name}>
        <IconInput placeholder="Сергеевич" value={values.middle_name} onChange={(e) => onChange("middle_name", e.target.value)} hasError={!!errors.middle_name} />
      </FormItem>
      <FormItem label="Дата рождения" error={errors.birth_date} required>
        <CustomDatePicker value={values.birth_date} onChange={(v) => onChange("birth_date", v)} hasError={!!errors.birth_date} />
      </FormItem>
      <FormItem label="Пол" error={errors.gender} className="sm:col-span-2" required>
        <SegmentControl options={GENDER_SEG} value={values.gender} onChange={(v) => onChange("gender", v)} />
      </FormItem>
      <FormItem label="О себе (Био)" error={errors.bio} className="sm:col-span-3">
        <TextArea placeholder="Краткая биография сотрудника..." maxLength={BIO_MAX_LENGTH} value={values.bio} onChange={(e) => onChange("bio", e.target.value)} hasError={!!errors.bio} />
        <span className="self-end text-[11px] tabular-nums text-gray-500 dark:text-slate-400">
          {values.bio?.length ?? 0} / {BIO_MAX_LENGTH}
        </span>
      </FormItem>
    </div>
  </section>
);
