import type { IOrderType } from "../../catalog";
import type { IOrderItem } from "../../model";
import type { IOrderViewProps, TRegistryView } from "../model";
import { OrderCard } from "./OrderCard";
import { OrdersTable } from "./OrdersTable";

interface IProps extends Omit<IOrderViewProps, "order" | "isNew"> {
  view: TRegistryView;
  orders: IOrderItem[];
  types: readonly IOrderType[];
  newKeys: string[];
}

/** Страница реестра таблицей или карточками. */
export const OrdersList = ({ view, orders, types, newKeys, ...viewProps }: IProps) => {
  if (view === "table") return <OrdersTable orders={orders} newKeys={newKeys} {...viewProps} />;
  return (
    <ul className="hr-orders-grid">
      {orders.map((order) => (
        <OrderCard
          key={order.key}
          order={order}
          tone={types.find(({ id }) => id === order.typeId)?.tone ?? "slate"}
          isNew={newKeys.includes(order.key)}
          {...viewProps}
        />
      ))}
    </ul>
  );
};
