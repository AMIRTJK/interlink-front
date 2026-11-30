import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { _axios } from "@shared/api";
import { countUnreadLetters } from "./lib";
import { UNREAD_SCAN_PER_PAGE, UNREAD_STALE_TIME, type IUnreadSource, type TUnreadCounts } from "./model";

interface IOptions {
  sources: IUnreadSource[];
  isEnabled: boolean;
  // Общие параметры списка (например, folder_id), чтобы счётчик совпадал с открытым списком.
  extraParams?: Record<string, unknown>;
}

/**
 * Число непрочитанных писем (is_unread) по каждому источнику: { [source.key]: count }.
 * Одинаковые источники в сайдбаре и во вкладках реестра делят кэш — запрос один.
 * Пока ответ не пришёл, ключа в результате нет.
 */
export const useUnreadCounts = ({ sources, isEnabled, extraParams }: IOptions): TUnreadCounts => {
  const results = useQueries({
    queries: sources.map((source) => {
      const params = { ...extraParams, ...source.params, per_page: UNREAD_SCAN_PER_PAGE };
      return {
        queryKey: [source.url, params],
        queryFn: async () => {
          const res = await _axios.get<unknown>(source.url, { params });
          return countUnreadLetters(res.data);
        },
        enabled: isEnabled,
        staleTime: UNREAD_STALE_TIME,
        keepPreviousData: true,
      };
    }),
  });

  // useQueries отдаёт новый массив на каждый рендер — объект пересобираем
  // только при смене чисел, иначе мемоизация потребителей бесполезна.
  const counts: TUnreadCounts = {};
  if (isEnabled) {
    results.forEach((result, index) => {
      const source = sources[index];
      if (source && typeof result.data === "number") counts[source.key] = result.data;
    });
  }
  const signature = JSON.stringify(counts);

  return useMemo(() => JSON.parse(signature) as TUnreadCounts, [signature]);
};
