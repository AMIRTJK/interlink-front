import type { IAdminUser } from "@entities/hr";

const cleanPosition = (value?: string) => (value ?? "").trim().replace(/\s+/g, " ");
const toKey = (value?: string) => cleanPosition(value).toLowerCase();

/** Справочник должностей из сотрудников: отдельной ручки у API нет. */
export const collectPositions = (users: IAdminUser[]): string[] => {
  const byKey = new Map<string, string>();
  users.forEach(({ position }) => {
    const key = toKey(position);
    if (key && !byKey.has(key)) byKey.set(key, cleanPosition(position));
  });
  return [...byKey.values()].sort((a, b) => a.localeCompare(b, "ru"));
};

/** Подсказки к введённому; уже введённая целиком должность в них не нужна. */
export const suggestPositions = (positions: string[], input?: string): string[] => {
  const query = toKey(input);
  return positions.filter((position) => {
    const key = toKey(position);
    return key !== query && key.includes(query);
  });
};
