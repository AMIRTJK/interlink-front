import type { TWarmupImport } from "@widgets/AuthWelcome";

/**
 * Начинает загрузку профиля вместе с запросом на вход: пока сервер отвечает,
 * код успевает прийти. Ошибку глушим: при переходе модуль запросится ещё раз.
 */
export const warmupProfile = (imports: TWarmupImport[]) => {
  imports.forEach((load) => void load().catch(() => undefined));
};
