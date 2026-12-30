import type { MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Eye, Trash2 } from "lucide-react";
import { cn } from "@shared/lib";
import { formatDay } from "../../../EmployeePage/documentModel";
import { IconButton } from "../../../Settings/common";
import { formatOrderNumber, getOrderPath } from "../../lib";
import { canRemoveOrder, joinFacts } from "../lib";
import type { IOrderViewProps } from "../model";
import { COLUMN_VISIBILITY, UNDER_NAME_VISIBILITY } from "./columns";
import { OrderStatus } from "./OrderStatus";

const CELL_CLASS = "px-2.5 py-2";
const NUMBER_CLASS =
  "block max-w-full cursor-pointer truncate rounded text-left text-sm font-semibold tabular-nums text-slate-800 outline-th-accent-500 hover:text-th-accent-700 focus-visible:outline-2 dark:text-slate-100 dark:hover:text-th-accent-300";

/** Кнопки и ссылки строки сами обрабатывают нажатие, в том числе с Ctrl и Shift. */
const stopRowClick = (event: MouseEvent) => event.stopPropagation();

export const OrderRow = ({ order, isNew, listSearch, onView, onRemove }: IOrderViewProps) => {
  const navigate = useNavigate();
  const isLocal = order.source === "local";
  const path = getOrderPath(order.key);
  const state = { listSearch };
  const number = formatOrderNumber(order.number);
  const date = order.date ? formatDay(order.date) : "";

  const handleOpen = () => {
    if (isLocal) navigate(path, { state });
    else onView(order);
  };

  return (
    <tr
      onClick={handleOpen}
      className={cn(
        "h-[56px] cursor-pointer border-t border-zinc-200 transition-colors hover:bg-th-accent-50/60 dark:border-th-high/60 dark:hover:bg-th-high/40",
        isNew && "hr-orders-row--new",
      )}
    >
      <td className={cn(CELL_CLASS, "pl-4")}>
        <div onClick={stopRowClick} className="flex min-w-0">
          {isLocal ? (
            <Link to={path} state={state} className={NUMBER_CLASS}>
              {number}
            </Link>
          ) : (
            <button type="button" onClick={() => onView(order)} className={NUMBER_CLASS}>
              {number}
            </button>
          )}
        </div>
        <p className="mt-0.5 line-clamp-2 wrap-anywhere text-xs text-slate-500 dark:text-slate-400">
          {order.title}
          {!isLocal && " · с сервера"}
        </p>
        <p
          className={cn(
            "mt-0.5 line-clamp-2 wrap-anywhere text-xs text-slate-700 dark:text-slate-200",
            UNDER_NAME_VISIBILITY.employee,
          )}
        >
          {order.employeeName}
        </p>
        <p
          className={cn(
            "mt-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400",
            UNDER_NAME_VISIBILITY.date,
          )}
        >
          {date || "Дата не указана"}
        </p>
        <OrderStatus order={order} className={cn("mt-1", UNDER_NAME_VISIBILITY.status)} />
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.employee)}>
        <p className="line-clamp-2 wrap-anywhere text-slate-800 dark:text-slate-100">
          {order.employeeName}
        </p>
        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
          {joinFacts([order.position])}
        </p>
        <p
          className={cn(
            "truncate text-xs text-slate-500 dark:text-slate-400",
            UNDER_NAME_VISIBILITY.department,
          )}
        >
          {joinFacts([order.department])}
        </p>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.department)}>
        <span className="line-clamp-2 wrap-anywhere">{order.department || "—"}</span>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.type)}>
        <span className="line-clamp-2 wrap-break-word">{order.typeName}</span>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.status)}>
        <OrderStatus order={order} />
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.date, "whitespace-nowrap tabular-nums")}>
        {date || "—"}
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.signedBy)}>
        <span className="line-clamp-2 wrap-anywhere text-xs">{order.signedBy || "—"}</span>
      </td>
      <td className="py-2 pr-2">
        <div className="flex items-center justify-end">
          <div onClick={stopRowClick} className="flex items-center">
            {canRemoveOrder(order) && (
              <IconButton
                label={`Удалить черновик: ${number}`}
                icon={<Trash2 size={15} />}
                onClick={() => onRemove(order)}
                isDanger
              />
            )}
            <IconButton
              label={`${isLocal ? "Быстрый просмотр" : "Просмотр"}: ${number}`}
              icon={<Eye size={16} />}
              onClick={() => onView(order)}
            />
          </div>
          <ChevronRight
            size={16}
            className="ml-1 hidden shrink-0 text-slate-400 @min-[460px]:block"
            aria-hidden
          />
        </div>
      </td>
    </tr>
  );
};
