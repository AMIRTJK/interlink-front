import { cn } from "@shared/lib";
import type { IOrderItem } from "../../model";
import type { IOrderViewProps } from "../model";
import { COLUMN_VISIBILITY, COLUMNS } from "./columns";
import { OrderRow } from "./OrderRow";

interface IProps extends Omit<IOrderViewProps, "order" | "isNew"> {
  orders: IOrderItem[];
  newKeys: string[];
}

const HEAD_CLASS = "px-2.5 py-2 font-medium";

export const OrdersTable = ({ orders, newKeys, ...rowProps }: IProps) => (
  <div className="ui-glass overflow-hidden rounded-2xl border border-zinc-200 bg-white/40 shadow-sm dark:border-th-high/50 dark:bg-th-raised/90">
    <div className="@container">
      <table className="w-full table-fixed border-collapse text-left text-[13px] text-slate-600 dark:text-slate-300">
        <thead>
          <tr className="h-10 text-slate-500 dark:text-slate-400">
            <th scope="col" className={cn(HEAD_CLASS, "pl-4")}>
              <span className="block truncate">Номер и название</span>
            </th>
            {COLUMNS.map(({ key, title, width }) => (
              <th key={key} scope="col" className={cn(HEAD_CLASS, COLUMN_VISIBILITY[key], width)}>
                <span className="block truncate">{title}</span>
              </th>
            ))}
            <th scope="col" className="w-[76px] @min-[460px]:w-[104px]">
              <span className="sr-only">Действия</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OrderRow
              key={order.key}
              order={order}
              isNew={newKeys.includes(order.key)}
              {...rowProps}
            />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
