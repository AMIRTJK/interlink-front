import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { IHrOrder } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";
import { getSheetKeys, LOCAL_QUERY_OPTIONS } from "../../Documents/api/keys";
import { useRegistryEmployees } from "../../Documents/api";
import { toList, type TListResponse } from "../../EmployeePage/lib";
import { fromLocalOrder, fromServerOrder } from "../lib";
import type { IOrderItem } from "../model";
import { ORDERS_KEY_ROOT } from "../ordersStore";
import { normalizeOrders } from "../server/model";
import { ordersRepository } from "../storage";
import { useOrderTypes } from "./useOrderTypes";

/** Свежие — первыми; без даты — в конце. */
const byDate = (a: IOrderItem, b: IOrderItem) =>
  b.date.localeCompare(a.date) || b.number.localeCompare(a.number, "ru", { numeric: true });

const toFact = (value: string) => (value === "—" ? "" : value);

/**
 * Приказы сервера вместе с временным хранилищем портала. Отказ одного источника не
 * прячет другой; без списка сотрудников нет только фото и отделов у приказов сервера.
 */
export const useOrders = () => {
  const types = useOrderTypes();
  const { employees } = useRegistryEmployees();
  const local = useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: getSheetKeys(ORDERS_KEY_ROOT).list,
    queryFn: ordersRepository.list,
  });
  const server = useGetQuery<undefined, TListResponse<IHrOrder>>({
    url: ApiRoutes.GET_HR_ORDERS,
    useToken: true,
  });

  const orders = useMemo(() => {
    const facts = new Map(
      employees.map(({ id, department, photo }) => [
        id,
        { department: toFact(department), photo: photo || null },
      ]),
    );
    return [
      ...(local.data ?? []).map((order) =>
        fromLocalOrder(order, facts.get(order.employeeId)?.photo ?? null),
      ),
      ...normalizeOrders(toList(server.data)).map((order) =>
        fromServerOrder(order, types, facts.get(order.employeeId)),
      ),
    ].sort(byDate);
  }, [employees, local.data, server.data, types]);

  return {
    orders,
    types,
    isLoading: local.isLoading || server.isLoading,
    /** Сервер не ответил: показаны только приказы этого браузера. */
    isServerError: server.isError && !server.data,
    isLocalError: local.isError,
    refetch: () => Promise.all([local.refetch(), server.refetch()]),
  };
};

/** `data === null` — приказа нет. */
export const useLocalOrder = (id: string) =>
  useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: getSheetKeys(ORDERS_KEY_ROOT).record(id),
    queryFn: () => ordersRepository.get(id),
  });
