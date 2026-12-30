import { useQuery } from "@tanstack/react-query";
import type { IHrDocument } from "@entities/hr";
import { _axios, ApiRoutes } from "@shared/api";
import { tokenControl } from "@shared/lib";
import { getPreviewMime } from "../lib";

const CACHE_TIME_MS = 60_000;

/** Файл документа с сервера для просмотра; неизвестный вид не запрашиваем. */
export const useServerFile = ({ id, original_name, mime }: IHrDocument) => {
  const url = ApiRoutes.DOWNLOAD_HR_DOCUMENT.replace(":id", String(id));
  return useQuery({
    queryKey: [url, "blob", tokenControl.getUserId()],
    queryFn: async ({ signal }) => {
      const { data } = await _axios.get<Blob>(url, { responseType: "blob", signal });
      return data;
    },
    enabled: getPreviewMime(original_name ?? "", mime ?? "") !== null,
    staleTime: Infinity,
    // Сканы большие: в памяти держим недолго.
    cacheTime: CACHE_TIME_MS,
    refetchOnWindowFocus: false,
  });
};
