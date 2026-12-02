// Чистая часть блокировки сеанса: без React, axios и localStorage, поэтому
// проверяется тестами на встроенном раннере Node.

export const SESSION_LOCK_STORAGE_KEY = "interlink/sessionLock";
/** Временная блокировка только в браузере, пока на сервере нет auth/lock. */
export const LOCAL_LOCK_STORAGE_KEY = "interlink/sessionLockLocal";
export const SESSION_LOCKED_STATUS = 423;
export const SESSION_LOCKED_CODE = "SESSION_LOCKED";

/**
 * checking — ответа auth/me ещё нет, unavailable — он не загрузился: в обоих
 * случаях данные портала показывать нельзя.
 */
export type TSessionStatus = "checking" | "unavailable" | "unlocked" | "locked";

export interface ISessionState {
  status: TSessionStatus;
  /** Растёт при каждой блокировке и разблокировке: по нему узнаём опоздавшие ответы. */
  revision: number;
}

export type TSessionEvent =
  | { type: "lock" }
  | { type: "unlock" }
  | { type: "rejected"; sentRevision: number }
  | { type: "serverState"; isLocked: boolean | null; sentRevision: number }
  | { type: "checkStarted" }
  | { type: "checkFailed" };

const toLocked = (state: ISessionState): ISessionState =>
  state.status === "locked"
    ? state
    : { status: "locked", revision: state.revision + 1 };

const toUnlocked = (state: ISessionState): ISessionState => {
  if (state.status === "unlocked") return state;
  const revision = state.status === "locked" ? state.revision + 1 : state.revision;
  return { status: "unlocked", revision };
};

/**
 * Запрос, отправленный до блокировки или разблокировки, может ответить уже
 * после неё. Его ответ описывает прошлое и состояние менять не должен.
 */
export const reduceSession = (
  state: ISessionState,
  event: TSessionEvent,
): ISessionState => {
  switch (event.type) {
    case "lock":
      return toLocked(state);
    case "unlock":
      return toUnlocked(state);
    case "rejected":
      return event.sentRevision === state.revision ? toLocked(state) : state;
    case "serverState":
      if (event.sentRevision !== state.revision) return state;
      if (event.isLocked) return toLocked(state);
      // Ответ без поля is_locked снимает ожидание, но не саму блокировку.
      if (event.isLocked === null && state.status === "locked") return state;
      return toUnlocked(state);
    case "checkStarted":
      return state.status === "unavailable" ? { ...state, status: "checking" } : state;
    case "checkFailed":
      return state.status === "checking" ? { ...state, status: "unavailable" } : state;
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Object.prototype.toString.call(value) === "[object Object]";

/**
 * 423 считаем блокировкой сеанса и без кода в теле: у запросов файлов тело —
 * Blob, и прочитать код синхронно нельзя. Другой явный код — не наш случай.
 */
export const isSessionLockedResponse = (status: number | undefined, body: unknown) => {
  if (status !== SESSION_LOCKED_STATUS) return false;
  if (!isRecord(body) || typeof body.code !== "string") return true;
  return body.code === SESSION_LOCKED_CODE;
};

/**
 * is_locked из ответа auth/me. Пользователь бывает вложен в `data.user`.
 * null — поля нет; undefined — это вообще не ответ auth/me.
 */
export const readServerLock = (body: unknown): boolean | null | undefined => {
  if (!isRecord(body)) return undefined;
  const envelope = isRecord(body.data) ? body.data : body;
  const user = isRecord(envelope.user) ? envelope.user : envelope;
  const value = envelope.is_locked ?? user.is_locked;
  if (typeof value === "boolean") return value;
  return "id" in user ? null : undefined;
};

export interface IAllowedRequest {
  method: string;
  url: string;
}

const toPath = (url: string) =>
  url.replace(/^https?:\/\/[^/]+/i, "").replace(/[?#].*$/, "").replace(/\/+$/, "");

/** Метод важен: PATCH auth/me живёт по тому же адресу, но заблокированному запрещён. */
export const isRequestAllowed = (
  method: string | undefined,
  url: string | undefined,
  allowed: readonly IAllowedRequest[],
) => {
  const path = toPath(url ?? "");
  const verb = (method ?? "get").toLowerCase();
  return allowed.some((item) => item.method === verb && item.url === path);
};

/** Необратимый отпечаток токена: сам токен повторно нигде не сохраняется. */
export const getSessionFingerprint = (token: string): string => {
  let hash = 5381;
  for (let i = 0; i < token.length; i += 1) {
    hash = ((hash << 5) + hash + token.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(36);
};
