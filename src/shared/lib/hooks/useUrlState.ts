import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

/** Значение из адреса, если оно допустимо: ссылку могли поправить руками. */
export const pickUrlOption = <T extends string>(
  value: string,
  options: readonly T[],
  fallback: T,
): T => options.find((option) => option === value) ?? fallback;

/** Номер страницы из адреса: целое от 1, иначе 1. */
export const parseUrlPage = (value: string): number => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

/**
 * Состояние экрана (фильтры, поиск, вкладка, страница) в адресе страницы:
 * переживает F5 и передаётся ссылкой. Значения по умолчанию в адрес не пишутся,
 * чужие параметры сохраняются, история браузера не засоряется.
 *
 * `defaults` — константа модуля. Связанные поля меняем одним вызовом:
 * `setState({ status: "done", page: "1" })`. Текст из поля ввода пишем с
 * задержкой, само поле держит локальное значение.
 */
export const useUrlState = <T extends Record<string, string>>(defaults: T) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(defaults).map(([key, fallback]) => [
          key,
          searchParams.get(key) ?? fallback,
        ]),
      ) as Record<keyof T, string>,
    [searchParams, defaults],
  );

  const setState = useCallback(
    (patch: Partial<Record<keyof T, string>>) => {
      // Адрес читаем из браузера, а не из замыкания: второй вызов в том же
      // обработчике иначе затёр бы первый.
      const next = new URLSearchParams(window.location.search);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined) return;
        if (value === defaults[key]) next.delete(key);
        else next.set(key, String(value));
      });
      setSearchParams(next, { replace: true });
    },
    [setSearchParams, defaults],
  );

  return [state, setState] as const;
};
