import type { TUnlockFailure } from "../lockModel";

const WRONG_PASSWORD_STATUS = 422;
const TOO_MANY_ATTEMPTS_STATUS = 429;

/** Окно лимита попыток на сервере — на случай ответа без retry_after. */
const DEFAULT_RETRY_AFTER_SEC = 60;

const toSeconds = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const seconds = Number(value);
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : null;
};

/** Разбор отказа auth/unlock. Тело важнее заголовка: Retry-After бывает скрыт CORS. */
export const resolveUnlockFailure = (
  status: number | undefined,
  body: unknown,
  retryAfterHeader: unknown,
): TUnlockFailure => {
  if (status === WRONG_PASSWORD_STATUS) return { status: "invalid" };
  if (status !== TOO_MANY_ATTEMPTS_STATUS) return { status: "failed" };
  const bodyValue = (body as { retry_after?: unknown } | null | undefined)?.retry_after;
  return {
    status: "throttled",
    retryAfter:
      toSeconds(bodyValue) ?? toSeconds(retryAfterHeader) ?? DEFAULT_RETRY_AFTER_SEC,
  };
};

export const getSecondsLeft = (deadline: number, now: number): number =>
  Math.max(0, Math.ceil((deadline - now) / 1000));
