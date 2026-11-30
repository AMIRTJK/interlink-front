import type { TUnreadCounts } from "./model";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// Пагинированный ответ Laravel кладёт письма в data.data, часть ручек — прямо в data.
const readItems = (response: unknown): unknown[] => {
  if (!isRecord(response)) return [];
  const { data } = response;
  if (Array.isArray(data)) return data;
  return isRecord(data) && Array.isArray(data.data) ? data.data : [];
};

export const countUnreadLetters = (response: unknown): number =>
  readItems(response).filter((item) => isRecord(item) && item.is_unread === true).length;

export const sumUnreadCounts = (counts: TUnreadCounts): number | undefined => {
  const values = Object.values(counts);
  return values.length ? values.reduce((sum, value) => sum + value, 0) : undefined;
};
