import { useSearchParams } from "react-router-dom";

type TSetParams = (
  key: string | Record<string, unknown>,
  value?: unknown,
) => void;

interface IDynamicSearchParams {
  paramsString: string;
  params: Record<string, string>;
  setParams: TSetParams;
  deleteParams: (keys: string | string[]) => void;
}

/**
 * Параметры адреса как объект. Пустое значение убирает параметр; связанные
 * параметры меняем одним вызовом: `setParams({ status, page: 1 })`, остальные
 * при этом сохраняются. Запись в истории браузера заменяется: иначе «Назад»
 * возвращала бы на адрес без страницы, а таблица тут же дописывала бы её снова.
 */
export const useDynamicSearchParams = (
  scope?: string,
): IDynamicSearchParams => {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = Object.fromEntries(
    [...searchParams].map(([key, value]) => [
      scope ? key.replace(/^.*?-/, "") : key,
      value,
    ]),
  );

  const setParams: TSetParams = (key, value) => {
    const patch = typeof key === "string" ? { [key]: value } : key;
    // Адрес читаем из браузера, а не из замыкания: второй вызов в том же
    // обработчике иначе затёр бы первый.
    const next = new URLSearchParams(window.location.search);
    const before = next.toString();

    Object.entries(patch).forEach(([name, nextValue]) => {
      if (nextValue) next.set(name, String(nextValue));
      else next.delete(name);
    });

    if (next.toString() !== before) setSearchParams(next, { replace: true });
  };

  const deleteParams = (keys: string | string[]) => {
    const names = Array.isArray(keys) ? keys : [keys];
    setParams(Object.fromEntries(names.map((name) => [name, undefined])));
  };

  return {
    paramsString: searchParams.toString(),
    params,
    setParams,
    deleteParams,
  };
};
