import type { TWarmupImport } from "@widgets/AuthWelcome";

/** Код экрана, который откроется сразу после входа. */
export const PROFILE_WARMUP_IMPORTS: TWarmupImport[] = [
  () => import("@widgets/layout"),
  () => import("@pages/modules/profile/ProfilePage"),
];

/**
 * Начинает загрузку профиля вместе с запросом на вход: пока сервер отвечает,
 * код успевает прийти. Ошибку глушим: при переходе модуль запросится ещё раз.
 */
export const warmupProfile = () => {
  PROFILE_WARMUP_IMPORTS.forEach((load) => void load().catch(() => undefined));
};
