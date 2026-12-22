import { useMemo, useState } from "react";
import { sortCorrespondenceById, useGetQuery } from "@shared/lib";
import type { IRegistryLetter } from "../../lib/letter";
import type { IRegistryMeta } from "../registryLayout/registryLayoutModel";

interface IParams {
  url: string;
  params: Record<string, unknown>;
  /** Набор писем, внутри которого меняются только страница и фильтры. */
  scope: string;
}

/**
 * Письма текущей страницы реестра. При листании и фильтрации прежняя страница
 * остаётся на экране до ответа сервера; письма другой вкладки или папки не
 * показываем — под новым заголовком они выглядели бы как её содержимое.
 */
export const useRegistryDocuments = ({ url, params, scope }: IParams) => {
  const { data, mainQuery } = useGetQuery({
    url,
    params,
    options: { keepPreviousData: true },
  });

  const { isPreviousData } = mainQuery;
  const [loadedScope, setLoadedScope] = useState<string | null>(null);
  if (data && !isPreviousData && loadedScope !== scope) setLoadedScope(scope);

  const responseData =
    isPreviousData && loadedScope !== scope ? undefined : data;

  const documents = useMemo(
    () =>
      sortCorrespondenceById<IRegistryLetter>(
        responseData?.data?.data || responseData?.data || [],
      ),
    [responseData],
  );
  // Laravel часто вкладывает мета-данные в объект meta
  const meta = useMemo<IRegistryMeta>(
    () => responseData?.data?.meta || responseData?.data || {},
    [responseData],
  );

  return { documents, meta };
};
