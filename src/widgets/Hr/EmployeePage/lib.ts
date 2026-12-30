import dayjs from "dayjs";

const RU_DATE = /^\d{2}\.\d{2}\.\d{4}/;

/** Дата для показа; уже готовую «24.12.2026» dayjs прочёл бы как месяц и день. */
export const formatDate = (value?: string | null): string => {
  if (!value) return "—";
  if (RU_DATE.test(value)) return value.slice(0, 10);
  const date = dayjs(value);
  return date.isValid() ? date.format("DD.MM.YYYY") : value;
};

export const genderLabel = (gender?: string): string => {
  if (gender === "male") return "Мужской";
  if (gender === "female") return "Женский";
  return gender || "—";
};

/** Адрес списка с фильтрами, который передаёт сам список при переходе. */
export const readListSearch = (state: unknown): string =>
  typeof state === "object" &&
  state !== null &&
  "listSearch" in state &&
  typeof state.listSearch === "string"
    ? state.listSearch
    : "";

export type TListResponse<T> = T[] | { data?: T[] | { data?: T[] } };

/** Список из ответа: массив, конверт `{ data }` или страница пагинации в нём. */
export const toList = <T>(response?: TListResponse<T>): T[] => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  const inner = response.data;
  if (Array.isArray(inner)) return inner;
  return Array.isArray(inner?.data) ? inner.data : [];
};
