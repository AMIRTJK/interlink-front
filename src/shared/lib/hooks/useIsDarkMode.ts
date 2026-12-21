import { useSyncExternalStore } from "react";

const subscribeDarkClass = (onStoreChange: () => void) => {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
};

const getDarkSnapshot = (): boolean =>
  typeof document !== "undefined" &&
  document.documentElement.classList.contains("dark");

/**
 * Отслеживает тёмную тему приложения.
 *
 * Тема переключается классом `.dark` на <html> (см. useDesignSettings /
 * tokenControl), поэтому подписываемся на изменение класса и возвращаем
 * актуальное значение. Нужен, чтобы прокидывать `theme.darkAlgorithm` в antd
 * `ConfigProvider` для модулей, построенных на Tailwind + antd.
 */
export const useIsDarkMode = (): boolean =>
  useSyncExternalStore(subscribeDarkClass, getDarkSnapshot, () => false);
