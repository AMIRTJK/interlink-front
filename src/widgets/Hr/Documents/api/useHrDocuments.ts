import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { IHrDocument } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";
import { toList, type TListResponse } from "../../EmployeePage/lib";
import { fromLocal, fromServer } from "../lib";
import type { IDocumentItem } from "../model";
import { documentsRepository } from "../storage";
import { DOCUMENTS_KEY_ROOT, getSheetKeys, LOCAL_QUERY_OPTIONS } from "./keys";
import { useDocumentCatalog } from "./useDocumentCatalog";

interface IDocumentsParams {
  per_page: number;
  employee_id?: number;
}

const PAGE_SIZE = 1000;

/** Свежие — первыми. */
const byUpdated = (a: IDocumentItem, b: IDocumentItem) =>
  Date.parse(b.updatedAt || "") - Date.parse(a.updatedAt || "") || a.title.localeCompare(b.title, "ru");

/**
 * Документы сервера вместе с временным хранилищем портала; без `employeeId` — всех
 * сотрудников. Отказ одного источника не прячет другой.
 */
export const useHrDocuments = (employeeId?: number) => {
  const types = useDocumentCatalog();
  const local = useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: getSheetKeys(DOCUMENTS_KEY_ROOT).list,
    queryFn: documentsRepository.list,
  });
  const server = useGetQuery<IDocumentsParams, TListResponse<IHrDocument>>({
    url: ApiRoutes.GET_HR_DOCUMENTS,
    params: { per_page: PAGE_SIZE, ...(employeeId && { employee_id: employeeId }) },
    useToken: true,
  });

  const documents = useMemo(
    () =>
      [
        ...(local.data ?? []).map((document) => fromLocal(document, types)),
        ...toList(server.data).map((document) => fromServer(document, types)),
      ]
        // Отбор по сотруднику на сервере не подтверждён, поэтому повторяем его здесь.
        .filter((item) => employeeId === undefined || item.employeeId === employeeId)
        .sort(byUpdated),
    [local.data, server.data, types, employeeId],
  );

  return {
    documents,
    types,
    isLoading: local.isLoading || server.isLoading,
    /** Сервер не ответил: показаны только документы этого браузера. */
    isServerError: server.isError && !server.data,
    isLocalError: local.isError,
    refetch: () => Promise.all([local.refetch(), server.refetch()]),
  };
};
