import { useMemo } from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import type { IHrOrder } from "@entities/hr";
import { normalizeOrders } from "../../Orders/model";
import { toList, type TListResponse } from "../lib";

/** Приказы сотрудника. Ключ запроса общий с разделом «Приказы», отбор — на клиенте. */
export const useEmployeeOrders = (employeeId: number) => {
  const { data, isLoading, isError, refetch } = useGetQuery<
    undefined,
    TListResponse<IHrOrder>
  >({
    url: ApiRoutes.GET_HR_ORDERS,
    useToken: true,
  });

  const orders = useMemo(
    () => normalizeOrders(toList(data)).filter((order) => order.employeeId === employeeId),
    [data, employeeId],
  );

  return { orders, isLoading, isError, refetch };
};
