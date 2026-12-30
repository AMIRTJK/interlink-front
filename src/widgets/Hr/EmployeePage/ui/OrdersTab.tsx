import { Link } from "react-router-dom";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { cn } from "@shared/lib";
import { NoBackendNote } from "../../common";
import { CHIP_CLASS } from "../../Documents/document/model";
import { toTypeKey } from "../../Orders/catalog";
import { formatOrderNumber, getOrderPath } from "../../Orders/lib";
import type { IOrderItem } from "../../Orders/model";
import { ORDER_STATUS_META } from "../../Orders/ordersStore";
import { useEmployeeOrders } from "../api/useEmployeeOrders";
import { formatDay } from "../documentModel";
import { TabList } from "./TabList";

const UNKNOWN_CHIP = "bg-slate-100 text-slate-600 dark:bg-th-high dark:text-slate-300";

const OrderRow = ({ order }: { order: IOrderItem }) => {
  const { title, typeName, rawStatus } = order;
  const status = order.status && ORDER_STATUS_META[order.status];
  const statusLabel = rawStatus || status?.label;
  return (
    <li>
      <Link
        to={getOrderPath(order.key)}
        className="-mx-2 flex items-start gap-3 rounded-lg px-2 py-3 outline-th-accent-500 transition-colors hover:bg-slate-500/5 focus-visible:outline-2"
      >
        <span className="min-w-0 flex-1">
          <span className="block wrap-anywhere text-sm font-semibold text-slate-800 dark:text-slate-100">
            {formatOrderNumber(order.number)} · {title}
          </span>
          {toTypeKey(typeName) !== toTypeKey(title) && (
            <span className="mt-0.5 block wrap-anywhere text-xs text-slate-500 dark:text-slate-400">
              {typeName}
            </span>
          )}
          {statusLabel && (
            <span className={cn(CHIP_CLASS, "mt-1.5", status?.chip ?? UNKNOWN_CHIP)}>
              {statusLabel}
            </span>
          )}
        </span>
        <span className="shrink-0 text-xs leading-5 tabular-nums text-slate-500 dark:text-slate-400">
          {formatDay(order.date)}
        </span>
      </Link>
    </li>
  );
};

interface IWarningProps {
  text: string;
  onRetry: () => void;
}

/** Один из источников не ответил: список виден, но неполный. */
const OrdersWarning = ({ text, onRetry }: IWarningProps) => (
  <div
    role="status"
    className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-rose-300/60 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-800 dark:border-rose-800/50 dark:bg-rose-900/25 dark:text-rose-200"
  >
    <TriangleAlert size={14} className="shrink-0" aria-hidden />
    <span className="min-w-0 flex-1 basis-48">{text}</span>
    <button
      type="button"
      onClick={onRetry}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-md font-semibold underline-offset-2 outline-th-accent-500 hover:underline focus-visible:outline-2"
    >
      <RefreshCw size={12} aria-hidden /> Повторить
    </button>
  </div>
);

export const OrdersTab = ({ employeeId }: { employeeId: number }) => {
  const { orders, isLoading, isServerError, isLocalError, refetch } =
    useEmployeeOrders(employeeId);
  const hasOrders = orders.length > 0;
  const hasError = isServerError || isLocalError;

  const handleRetry = () => void refetch();

  return (
    <>
      {orders.some(({ local }) => local) && (
        <NoBackendNote isCompact className="mb-3 max-w-full whitespace-normal">
          Созданные на портале приказы хранятся только в этом браузере
        </NoBackendNote>
      )}
      {hasOrders && hasError && (
        <OrdersWarning
          text={
            isServerError
              ? "Сервер не ответил: список может быть неполным."
              : "Не удалось прочитать приказы, сохранённые в этом браузере."
          }
          onRetry={handleRetry}
        />
      )}
      <TabList
        isLoading={isLoading}
        // Сбой одного источника не прячет приказы другого.
        isError={hasError && !hasOrders}
        isEmpty={!hasOrders}
        onRetry={handleRetry}
        errorTitle="Не удалось загрузить приказы"
        emptyTitle="Приказов пока нет"
        emptyDescription="Здесь появятся приказы по этому сотруднику."
      >
        {orders.map((order) => (
          <OrderRow key={order.key} order={order} />
        ))}
      </TabList>
    </>
  );
};
