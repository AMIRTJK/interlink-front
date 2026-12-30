import type { IEmployee } from "../../Employees/model";
import type { IDictionaryItem, TDictionaryId } from "./model";

/** Так нормализация сотрудника отмечает незаполненное поле. */
const EMPTY_VALUE = "—";

export interface IDictionaryRow {
  key: string;
  name: string;
  /** Запись справочника; `null` — значение есть только в карточках. */
  item: IDictionaryItem | null;
  /** Число сотрудников с таким значением; `null` — справочник с ними не связан. */
  employees: number | null;
}

const toKey = (value: string) => value.trim().toLowerCase();

const EMPLOYEE_FIELDS: Partial<Record<TDictionaryId, "department" | "position">> = {
  departments: "department",
  positions: "position",
};

const countEmployeeValues = (employees: IEmployee[], field: "department" | "position") => {
  const counts = new Map<string, { name: string; count: number }>();
  for (const employee of employees) {
    const name = employee[field].trim();
    if (!name || name === EMPTY_VALUE) continue;
    const known = counts.get(toKey(name));
    counts.set(toKey(name), { name: known?.name ?? name, count: (known?.count ?? 0) + 1 });
  }
  return counts;
};

/** Сохранённые значения и те, что встречаются только в карточках сотрудников. */
export const buildRows = (
  id: TDictionaryId,
  items: IDictionaryItem[],
  employees: IEmployee[],
): IDictionaryRow[] => {
  const field = EMPLOYEE_FIELDS[id];
  const counts = field ? countEmployeeValues(employees, field) : null;
  const saved = items.map((item) => ({
    key: item.id,
    name: item.name,
    item,
    employees: counts ? (counts.get(toKey(item.name))?.count ?? 0) : null,
  }));
  const savedKeys = new Set(items.map((item) => toKey(item.name)));
  const fromCards = [...(counts ?? [])]
    .filter(([key]) => !savedKeys.has(key))
    .map(([key, { name, count }]) => ({ key: `card-${key}`, name, item: null, employees: count }));
  return [...saved, ...fromCards].sort((a, b) => a.name.localeCompare(b.name, "ru"));
};

/** Причина, по которой значение нельзя записать, либо `null`. */
export const validateItem = (
  items: IDictionaryItem[],
  value: { name: string; code: string },
  hasCode: boolean,
  editedId?: string,
): string | null => {
  const others = items.filter((item) => item.id !== editedId);
  if (hasCode && !value.code.trim()) return "Укажите код";
  if (!value.name.trim()) return "Укажите название";
  if (hasCode && others.some((item) => toKey(item.code) === toKey(value.code))) {
    return "Такой код уже есть";
  }
  if (others.some((item) => toKey(item.name) === toKey(value.name))) {
    return "Такое значение уже есть в справочнике";
  }
  return null;
};
