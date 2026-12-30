import { IPassportOcrFields } from "@entities/hr";
import type { IEmployeeFormValues } from "./formValues";

type TOcrFormField =
  | "last_name"
  | "first_name"
  | "middle_name"
  | "passport_series"
  | "passport_number"
  | "inn"
  | "address"
  | "birth_date"
  | "gender";

/** Дата к формату формы (YYYY-MM-DD): и из OCR, и при поиске дубликатов. */
export const normalizeOcrDate = (raw?: string | null): string | undefined => {
  const s = String(raw ?? "").trim();
  if (!s) return undefined;
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/); // ISO / YYYY-MM-DD...
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const dmy = s.match(/^(\d{2})[.\-/](\d{2})[.\-/](\d{4})$/); // DD.MM.YYYY
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return undefined;
};

// Нормализация пола из OCR к значениям сегмента формы ("male" | "female").
const normalizeOcrGender = (raw?: string | null): string | undefined => {
  const s = String(raw ?? "").trim().toLowerCase();
  if (!s) return undefined;
  if (["male", "m", "муж", "м"].some((v) => s.startsWith(v))) return "male";
  if (["female", "f", "жен", "ж"].some((v) => s.startsWith(v))) return "female";
  return undefined;
};

/**
 * Подставляет распознанные OCR-поля паспорта в значения формы сотрудника.
 * При overwrite = true (по умолчанию) перезаписывает поля распознанными данными из скана.
 */
export const applyPassportOcr = (
  values: IEmployeeFormValues,
  fields?: IPassportOcrFields | null,
  overwrite: boolean = true
): IEmployeeFormValues => {
  if (!fields) return values;
  const next = { ...values };

  const setField = (key: TOcrFormField, incoming?: string) => {
    if (incoming == null || incoming === "") {
      if (overwrite) {
        next[key] = "";
      }
      return;
    }
    const current = next[key];
    if (overwrite || current == null || current === "") {
      next[key] = incoming;
    }
  };

  setField("last_name", fields.last_name ?? undefined);
  setField("first_name", fields.first_name ?? undefined);
  setField("middle_name", fields.middle_name ?? undefined);
  setField("passport_series", fields.passport_series ?? undefined);
  setField("passport_number", fields.passport_number ?? undefined);
  setField("inn", fields.inn ?? undefined);
  setField("address", fields.address ?? undefined);
  setField("birth_date", normalizeOcrDate(fields.birth_date));
  setField("gender", normalizeOcrGender(fields.gender));

  return next;
};
