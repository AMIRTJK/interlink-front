import axios from "axios";

interface ILaravelErrorPayload {
  message?: unknown;
  errors?: Record<string, unknown>;
}

const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: "Некорректные данные запроса",
  401: "Сессия истекла. Войдите снова",
  403: "Недостаточно прав для выполнения операции",
  404: "Запрашиваемый ресурс не найден",
  409: "Конфликт данных. Обновите страницу и повторите",
  413: "Размер файла превышает допустимый предел",
  422: "Проверьте правильность заполнения полей",
  423: "Сеанс заблокирован",
  429: "Слишком много запросов. Повторите чуть позже",
};

const extractFirstValidationError = (
  errors: Record<string, unknown> | undefined,
): string | undefined => {
  if (!errors || typeof errors !== "object") return undefined;
  for (const value of Object.values(errors)) {
    if (Array.isArray(value)) {
      const first = value.find(
        (entry): entry is string => typeof entry === "string" && entry.trim().length > 0,
      );
      if (first) return first;
    } else if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
  }
  return undefined;
};

/**
 * Извлекает понятное пользователю сообщение об ошибке из ответа API или статуса HTTP.
 * Приоритет: сообщение сервера → первая ошибка валидации → кастомный `fallbackMessage` →
 * карта статусов / сетевая ошибка → дефолтный текст.
 */
export const resolveMutationErrorMessage = (
  error: unknown,
  fallbackMessage?: string,
): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ILaravelErrorPayload | undefined;
    if (typeof data?.message === "string" && data.message.trim().length > 0) {
      return data.message;
    }

    const validationError = extractFirstValidationError(data?.errors);
    if (validationError) {
      return validationError;
    }

    if (fallbackMessage) {
      return fallbackMessage;
    }

    const status = error.response?.status;
    if (!status) {
      if (error.code === "ECONNABORTED") {
        return "Превышено время ожидания ответа сервера";
      }
      return "Нет связи с сервером. Проверьте подключение к интернету";
    }

    if (HTTP_STATUS_MESSAGES[status]) {
      return HTTP_STATUS_MESSAGES[status];
    }

    if (status >= 500) {
      return "Ошибка сервера. Попробуйте позже";
    }

    return "Произошла ошибка при выполнении запроса";
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallbackMessage || "Произошла ошибка";
};
