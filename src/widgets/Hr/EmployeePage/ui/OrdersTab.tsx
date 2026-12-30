import { Link } from "react-router-dom";
import { cn } from "@shared/lib";
import { AppRoutes } from "@shared/config";
import { getStatusConfig } from "../../Orders/lib";
import { ORDER_STATUS_LABELS, type IOrderRecord } from "../../Orders/model";
import { useEmployeeOrders } from "../api/useEmployeeOrders";
import { formatDate } from "../lib";
import { TabList } from "./TabList";

const OrderRow = ({ order }: { order: IOrderRecord }) => {
  const status = getStatusConfig(order.status);
  const number = order.number || "";
  return (
    <li>
      <Link
        to={{
          pathname: AppRoutes.HR_ORDERS,
          search: number && `?${new URLSearchParams({ search: number })}`,
        }}
        className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 outline-th-accent-500 transition-colors hover:bg-slate-500/5 focus-visible:outline-2"
      >
        <span className="min-w-0 flex-1">
          <span className="block break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
            №{number.replace(/^№\s*/, "") || "—"} · {order.type}
          </span>
          <span
            className={cn(
              "mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              status.bg,
              status.text,
            )}
          >
            <span className={cn("size-1.5 rounded-full", status.dot)} />
            {ORDER_STATUS_LABELS[order.status] || order.status}
          </span>
        </span>
        <span className="shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {formatDate(order.date || order.orderDate)}
        </span>
      </Link>
    </li>
  );
};

export const OrdersTab = ({ employeeId }: { employeeId: number }) => {
  const { orders, isLoading, isError, refetch } = useEmployeeOrders(employeeId);
  return (
    <TabList
      isLoading={isLoading}
      isError={isError}
      isEmpty={orders.length === 0}
      onRetry={() => refetch()}
      errorTitle="Не удалось загрузить приказы"
      emptyTitle="Приказов пока нет"
      emptyDescription="Здесь появятся приказы по этому сотруднику."
    >
      {orders.map((order) => (
        <OrderRow key={order.id} order={order} />
      ))}
    </TabList>
  );
};
