const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Нормализует 2xx-ответ API разных форматов:
 * - стандартный конверт Laravel `{ success, message, data }`;
 * - конверт `{ data }` без флага `success`;
 * - прямой объект/массив или пустой ответ (`204 No Content`).
 */
export const unwrapApiEnvelope = <T>(
  body: unknown,
  fallbackError: string,
): T => {
  if (isPlainRecord(body)) {
    if ("success" in body) {
      if (body.success === false) {
        const message =
          typeof body.message === "string" && body.message
            ? body.message
            : fallbackError;
        throw new Error(message);
      }
      return ("data" in body ? body.data : body) as T;
    }

    if ("data" in body) {
      return body.data as T;
    }
  }

  return body as T;
};
