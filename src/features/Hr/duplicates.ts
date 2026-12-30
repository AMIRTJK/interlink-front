import type { IAdminUser } from "@entities/hr";
import type { IEmployeeFormValues } from "./formValues";
import { normalizeOcrDate } from "./passportOcr";

export interface IDuplicateMatch {
  user: IAdminUser;
  reasons: string[];
}

/** Серию набирают и кириллицей, и латиницей: на вид буквы одинаковы, а коды разные. */
const LATIN_LOOKALIKES: Record<string, string> = {
  а: "a", в: "b", е: "e", к: "k", м: "m", н: "h", о: "o", р: "p", с: "c", т: "t", у: "y", х: "x",
};

const normalizeText = (value?: string | null) =>
  String(value ?? "").trim().toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ");

const normalizeCode = (value?: string | null) =>
  normalizeText(value)
    .replace(/[^a-zа-я0-9]/g, "")
    .replace(/[а-я]/g, (letter) => LATIN_LOOKALIKES[letter] ?? letter);

type TPersonName = Pick<IAdminUser, "last_name" | "first_name" | "middle_name" | "full_name">;

const getNameParts = (person: TPersonName) => {
  const last = normalizeText(person.last_name);
  const first = normalizeText(person.first_name);
  if (last || first) return { last, first, middle: normalizeText(person.middle_name) };
  const [fullLast = "", fullFirst = "", ...rest] = normalizeText(person.full_name).split(" ");
  return { last: fullLast, first: fullFirst, middle: rest.join(" ") };
};

const isSameName = (a: TPersonName, b: TPersonName) => {
  const left = getNameParts(a);
  const right = getNameParts(b);
  if (!left.last || !left.first) return false;
  // Отчество необязательно: у одной из записей его могли не заполнить.
  const isMiddleOk = !left.middle || !right.middle || left.middle === right.middle;
  return left.last === right.last && left.first === right.first && isMiddleOk;
};

const isSameFilled = (a: string, b: string) => a !== "" && a === b;

const findReasons = (values: IEmployeeFormValues, user: IAdminUser): string[] => {
  const reasons: string[] = [];

  const birthDate = normalizeOcrDate(values.birth_date);
  if (birthDate && birthDate === normalizeOcrDate(user.birth_date) && isSameName(values, user)) {
    reasons.push("Совпадают ФИО и дата рождения");
  }
  if (
    isSameFilled(normalizeCode(values.passport_series), normalizeCode(user.passport_series)) &&
    isSameFilled(normalizeCode(values.passport_number), normalizeCode(user.passport_number))
  ) {
    reasons.push("Совпадают серия и номер паспорта");
  }
  if (isSameFilled(normalizeCode(values.inn), normalizeCode(user.inn))) {
    reasons.push("Совпадает ИНН");
  }
  return reasons;
};

/** Сотрудники, похожие на того, кого создают, с причинами; сильнее совпавшие — первыми. */
export const findDuplicates = (
  values: IEmployeeFormValues,
  users: IAdminUser[],
): IDuplicateMatch[] =>
  users
    .map((user) => ({ user, reasons: findReasons(values, user) }))
    .filter(({ reasons }) => reasons.length > 0)
    .sort((a, b) => b.reasons.length - a.reasons.length);
