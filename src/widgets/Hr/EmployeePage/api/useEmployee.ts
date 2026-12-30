import { useMemo } from "react";
import axios from "axios";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IAdminUser } from "@entities/hr";
import { normalizeUsers } from "../../Employees/model";

/** Отличает ключ страницы от запроса меню к той же ручке за текущим пользователем. */
const EMPLOYEE_PARAMS = { with_departments: 1, with_roles: 1 };

const NOT_FOUND_STATUS = 404;

/** Данные одного сотрудника для его страницы. */
export const useEmployee = (employeeId: number) => {
  const isValidId = Number.isInteger(employeeId) && employeeId > 0;
  const url = `${ApiRoutes.FETCH_USER_BY_ID}${employeeId}`;

  const { data, isLoading, refetch, mainQuery } = useGetQuery<
    typeof EMPLOYEE_PARAMS,
    { data?: IAdminUser | null }
  >({
    url,
    params: EMPLOYEE_PARAMS,
    useToken: true,
    options: { enabled: isValidId },
  });

  const raw = data?.data;
  const employee = useMemo(() => (raw?.id ? normalizeUsers([raw])[0] : undefined), [raw]);

  const { error } = mainQuery;
  const isNotFound =
    !isValidId ||
    (axios.isAxiosError(error) && error.response?.status === NOT_FOUND_STATUS) ||
    (mainQuery.isSuccess && !employee);

  return {
    employee,
    isLoading,
    isNotFound,
    refetch,
  };
};
