import type { AxiosError } from "axios";

/**
 * Подпись и отклонение привязаны к версии: фронт передаёт `version_id` той
 * версии, которую видит подписант. Сервер отвечает 409, если для подписи уже
 * выбрана другая версия, и 422, если версию не передали или она не подошла.
 * Автоматически подставлять новый id и переподписывать нельзя — подписант
 * должен прочитать актуальную версию и нажать «Подписать» заново.
 */
export const SIGN_VERSION_CONFLICT_STATUS = 409;
export const SIGN_VERSION_REJECTED_STATUS = 422;

export const SIGN_VERSION_CONFLICT_MESSAGE =
  "Документ изменился: для подписи выбрана другая версия. Мы открыли её — прочитайте и подпишите заново.";

export const SIGN_VERSION_REJECTED_MESSAGE =
  "Данные устарели: версия для подписи не подошла. Мы обновили документ — попробуйте снова.";

export interface ISignVersionCandidate {
  id: string | number;
  is_selected?: boolean;
}

export const getResponseStatus = (error: unknown): number | null => {
  const status = (error as AxiosError | undefined)?.response?.status;
  return typeof status === "number" ? status : null;
};

export const isSignVersionError = (error: unknown): boolean => {
  const status = getResponseStatus(error);
  return (
    status === SIGN_VERSION_CONFLICT_STATUS ||
    status === SIGN_VERSION_REJECTED_STATUS
  );
};

const asRecord = (source: unknown): Record<string, unknown> | null =>
  typeof source === "object" && source !== null
    ? (source as Record<string, unknown>)
    : null;

/** Текст ошибки от сервера; `error.message` не показываем — это «Request failed…». */
export const extractServerErrorMessage = (error: unknown): string | null => {
  const body = asRecord((error as AxiosError | undefined)?.response?.data);
  const message = body?.message;
  return typeof message === "string" && message ? message : null;
};

/** Отказ по правам до запроса: текст уже показал `useMutationQuery`. */
export const isPermissionBlockedError = (error: unknown): boolean =>
  error instanceof Error &&
  error.message === "У вас недостаточно прав для выполнения этой операции";

/**
 * Текст ошибки для пользователя: сообщение сервера, затем сообщение самой
 * ошибки (так приходит `{ success: false, message }`), и только потом наше.
 * Технические строки axios не показываем.
 */
export const buildRequestErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  const fromServer = extractServerErrorMessage(error);
  if (fromServer) return fromServer;

  const own = error instanceof Error ? error.message : null;
  if (own && !/^request failed|^network error|^timeout/i.test(own)) return own;

  return fallback;
};

const readVersionId = (source: unknown): string | number | null => {
  const record = asRecord(source);
  if (!record) return null;

  const value = record.version_id ?? record.selected_version_id;
  return typeof value === "number" || typeof value === "string" ? value : null;
};

/**
 * Версия, выбранная для подписи сейчас. Сначала смотрим тело ошибки — часть
 * ручек кладёт данные в `data`, часть в корень, — и только потом падаем на
 * список версий документа.
 */
export const resolveSelectedSignVersionId = (
  error: unknown,
  versions: ISignVersionCandidate[],
): string | number | null => {
  const body = asRecord((error as AxiosError | undefined)?.response?.data);
  const fromBody = readVersionId(body) ?? readVersionId(body?.data);
  if (fromBody != null) return fromBody;

  const selected = versions.find((version) => version.is_selected);
  return selected ? selected.id : null;
};
