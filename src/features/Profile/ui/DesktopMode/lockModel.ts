// Атрибут корня экрана блокировки (выставлен в DesktopMode/ui.tsx): этот узел
// не получает inert, когда всё остальное под ним отключается.
export const SESSION_LOCK_ROOT_ATTR = "data-session-lock";

export type TUnlockFailure =
  | { status: "invalid" }
  | { status: "failed" }
  | { status: "throttled"; retryAfter: number };

export type TUnlockResult = { status: "ok" } | TUnlockFailure;

export const UNLOCK_ERROR_TEXTS = {
  invalid: "Неверный пароль",
  failed: "Не удалось проверить пароль. Повторите попытку",
} as const;

export const getThrottleText = (secondsLeft: number) =>
  `Слишком много попыток. Повторите через ${secondsLeft} с`;

export const LOCK_CHOICE_TEXTS = {
  title: "Как заблокировать сеанс?",
  server: "Через сервер",
  serverHint: "Настоящая блокировка. Не сработает, пока её не включат на сервере.",
  local: "Только в браузере",
  localHint: "Временный способ для проверки. Пароль проверяется обычным входом.",
} as const;

export const LOCK_FAILED_TEXT = "Не удалось заблокировать сеанс. Повторите попытку";

export const SESSION_CHECK_TEXTS = {
  title: "Не удалось проверить сеанс",
  description: "Проверьте соединение и повторите попытку.",
  retry: "Повторить",
  logout: "Выйти из системы",
} as const;

export const LOCK_TEXTS = {
  title: "Сеанс заблокирован",
  passwordLabel: "Пароль",
  passwordPlaceholder: "Введите пароль",
  showPassword: "Показать пароль",
  hidePassword: "Скрыть пароль",
  submit: "Разблокировать",
  logout: "Выйти из системы",
  hideForm: "Скрыть",
  revealHint: "Нажмите любую клавишу",
  soundOn: "Включить звук",
  soundOff: "Выключить звук",
} as const;
