import { useMemo } from "react";
import type { IDepartmentShort } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";
import { toList, type TListResponse } from "../../EmployeePage/lib";

const LIST_SIZE = 1000;

/** Подразделения организации сотрудника — та же ручка, что и в его форме. */
export const useDepartments = (organizationId: number | null | undefined, isEnabled: boolean) => {
  const { data, isLoading, isError, refetch } = useGetQuery<
    { organization_id: number | null | undefined; per_page: number },
    TListResponse<IDepartmentShort>
  >({
    url: ApiRoutes.GET_DEPARTMENTS,
    params: { organization_id: organizationId, per_page: LIST_SIZE },
    useToken: true,
    options: { enabled: isEnabled && Boolean(organizationId) },
  });
  const departments = useMemo(() => toList(data), [data]);
  return { departments, isLoading, isError: isError && !data, refetch };
};
