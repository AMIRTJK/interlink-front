import { useMemo } from "react";
import { useOrders } from "../../Orders/api";

/** Приказы сотрудника: с сервера и созданные на портале. Отбор — на клиенте. */
export const useEmployeeOrders = (employeeId: number) => {
  const { orders: allOrders, isLoading, isServerError, isLocalError, refetch } = useOrders();
  const orders = useMemo(
    () => allOrders.filter((order) => order.employeeId === employeeId),
    [allOrders, employeeId],
  );
  return { orders, isLoading, isServerError, isLocalError, refetch };
};
