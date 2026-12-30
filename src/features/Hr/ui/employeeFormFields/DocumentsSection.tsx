import { Hash, MapPin, ScrollText } from "lucide-react";
import { FormItem, IconInput, SectionTitle } from "../inputs";
import type { ISectionProps } from "./model";

export const DocumentsSection = ({ values, errors, onChange }: ISectionProps) => (
  <section>
    <SectionTitle icon={<ScrollText size={13} />}>Документы</SectionTitle>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3 gap-y-3">
      <FormItem label="Серия паспорта" error={errors.passport_series} required>
        <IconInput
          placeholder="A"
          maxLength={1}
          icon={<ScrollText size={14} />}
          value={values.passport_series}
          onChange={(e) => {
            const val = e.target.value
              .toUpperCase()
              .replace(/[^A-ZА-ЯЁ]/gi, "")
              .slice(0, 1);
            onChange("passport_series", val);
          }}
          hasError={!!errors.passport_series}
        />
      </FormItem>
      <FormItem label="Номер паспорта" error={errors.passport_number} required>
        <IconInput
          placeholder="02545453"
          maxLength={8}
          value={values.passport_number}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, "").slice(0, 8);
            onChange("passport_number", val);
          }}
          hasError={!!errors.passport_number}
        />
      </FormItem>
      <FormItem label="ИНН" error={errors.inn} required>
        <IconInput
          placeholder="046935671"
          maxLength={9}
          icon={<Hash size={14} />}
          value={values.inn}
          onChange={(e) => {
            const val = e.target.value.replace(/\D/g, "").slice(0, 9);
            onChange("inn", val);
          }}
          hasError={!!errors.inn}
        />
      </FormItem>
      <FormItem label="Адрес" error={errors.address} className="sm:col-span-3" required>
        <IconInput placeholder="Душанбе" icon={<MapPin size={14} />} value={values.address} onChange={(e) => onChange("address", e.target.value)} hasError={!!errors.address} />
      </FormItem>
    </div>
  </section>
);
