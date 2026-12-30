import { useMemo } from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IEmployeeDocument } from "../documentModel";
import { toList, type TListResponse } from "../lib";

export const useEmployeeDocuments = (employeeId: number) => {
  const { data, isLoading, isError, refetch } = useGetQuery<
    { employee_id: number },
    TListResponse<IEmployeeDocument>
  >({
    url: ApiRoutes.GET_HR_DOCUMENTS,
    params: { employee_id: employeeId },
    useToken: true,
  });

  // Поддержка параметра employee_id на сервере не подтверждена: без отбора здесь
  // в карточку попали бы чужие документы.
  const documents = useMemo(
    () => toList(data).filter((document) => document.employee_id === employeeId),
    [data, employeeId],
  );

  return { documents, isLoading, isError, refetch };
};
