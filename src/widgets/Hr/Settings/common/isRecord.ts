/** Сужает данные извне (хранилище, ответ сервера) до объекта с неизвестными полями. */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
