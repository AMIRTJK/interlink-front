import { useMemo } from "react";
import type { IAdminUser } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";
import { useEmployeesArchive } from "../../Employees/archive";
import { ARCHIVED_STATUS, normalizeUsers } from "../../Employees/model";
import { toList, type TListResponse } from "../../EmployeePage/lib";

/** Те же параметры, что у списка сотрудников: ответ берётся из общего кэша. */
const REGISTRY_PARAMS = { with_departments: 1, with_roles: 1, per_page: 1000 };

/** Все сотрудники, включая архивных: их документы не должны пропадать. */
export const useRegistryEmployees = () => {
  const { data, isLoading, isError, refetch } = useGetQuery<
    typeof REGISTRY_PARAMS,
    TListResponse<IAdminUser>
  >({ url: ApiRoutes.GET_USERS, params: REGISTRY_PARAMS, useToken: true });
  const { archive } = useEmployeesArchive();

  const employees = useMemo(
    () =>
      normalizeUsers(toList(data)).map((employee) =>
        employee.id in archive ? { ...employee, status: ARCHIVED_STATUS } : employee,
      ),
    [data, archive],
  );
  return { employees, isLoading, isError: isError && !data, refetch };
};
