import { ArrowRight, Eye, FileCheck2, ScrollText, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@shared/lib";
import { STRETCHED_LINK_CLASS } from "../../../Documents/folder/model";
import { formatDay } from "../../../EmployeePage/documentModel";
import { IconButton, SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import type { TOrderTone } from "../../catalog";
import { formatOrderNumber, getOrderPath } from "../../lib";
import { canRemoveOrder, describeOrder, joinFacts } from "../lib";
import type { IOrderViewProps } from "../model";
import { OrderPhoto } from "./OrderPhoto";
import { OrderStatus } from "./OrderStatus";

interface IProps extends IOrderViewProps {
  tone: TOrderTone;
}

/** Приказ в виде листа с загнутым уголком. */
export const OrderCard = ({ order, tone, isNew, listSearch, onView, onRemove }: IProps) => {
  const isLocal = order.source === "local";
  const description = describeOrder(order);
  const number = formatOrderNumber(order.number);
  const viewLabel = isLocal ? "Быстрый просмотр" : "Просмотр";

  return (
    <li
      data-tone={tone}
      className={cn("hr-orders-tone hr-orders-card", isNew && "hr-orders-card--new")}
    >
      <article className="hr-orders-card__body">
        <div className="hr-orders-card__shape" aria-hidden>
          <span className="hr-orders-card__paper" />
          <span className="hr-orders-card__fold" />
        </div>

        <div className="flex min-h-[84px] items-start gap-3">
          <OrderPhoto
            photo={order.photo}
            name={order.employeeName}
            className="size-[84px] rounded-[20px]"
          />
          <div className="min-w-0 flex-1 pt-1.5">
            <p className="line-clamp-2 wrap-anywhere pr-6 text-[15px] font-semibold leading-5 text-slate-800 dark:text-slate-100">
              {order.employeeName}
            </p>
            <p className="mb-1.5 mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
              {joinFacts([order.position, order.department]) || "Должность не указана"}
            </p>
            <OrderStatus order={order} />
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-3 border-t border-slate-500/15 pt-3.5">
          <span className="hr-orders-icon grid size-9 shrink-0 place-items-center rounded-xl">
            <ScrollText size={18} strokeWidth={1.75} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {isLocal ? "Приказ · A4" : "Приказ · с сервера"}
            </p>
            <p className="truncate text-[15px] font-semibold tabular-nums text-th-accent-700 dark:text-th-accent-300">
              {number}
            </p>
          </div>
          {canRemoveOrder(order) && (
            <div className="relative z-10 shrink-0">
              <IconButton
                label={`Удалить черновик: ${number}`}
                icon={<Trash2 size={15} />}
                onClick={() => onRemove(order)}
                isDanger
              />
            </div>
          )}
        </div>

        <h3 className="mt-2.5 line-clamp-2 wrap-anywhere text-base font-semibold leading-snug text-slate-800 dark:text-slate-100">
          {order.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs tabular-nums text-slate-600 dark:text-slate-300">
          {order.typeName} · {order.date ? formatDay(order.date) : "дата не указана"}
        </p>
        {order.signedBy && (
          <p className="mt-1.5 flex min-w-0 items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <FileCheck2
              size={14}
              className="mt-px shrink-0 text-emerald-700 dark:text-emerald-300"
              aria-hidden
            />
            <span className="line-clamp-2 min-w-0 wrap-anywhere">Подписал: {order.signedBy}</span>
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
          {isLocal && (
            <Link
              to={getOrderPath(order.key)}
              state={{ listSearch }}
              aria-label={`Открыть редактор: ${description}`}
              className={cn(
                STRETCHED_LINK_CLASS,
                "inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors after:rounded-[20px] hover:text-th-accent-700 dark:text-slate-300 dark:hover:text-th-accent-300",
              )}
            >
              Открыть редактор
              <ArrowRight size={14} aria-hidden />
            </Link>
          )}
          <button
            type="button"
            onClick={() => onView(order)}
            aria-label={`${viewLabel}: ${description}`}
            className={cn(SECONDARY_BUTTON_CLASS, "relative z-10 ml-auto")}
          >
            <Eye size={14} aria-hidden />
            {viewLabel}
          </button>
        </div>
      </article>
    </li>
  );
};
