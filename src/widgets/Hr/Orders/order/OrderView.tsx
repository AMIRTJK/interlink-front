import { SheetStoreContext } from "../../Documents/store";
import { parseOrderKey } from "../lib";
import { ORDERS_STORE } from "../ordersStore";
import { LocalOrder } from "./LocalOrder";
import { ServerOrder } from "./server/ServerOrder";
import { OrderMessage } from "./ui/OrderMessage";

interface IProps {
  orderKey: string;
}

/** Страница приказа: редактор приказа портала или сведения приказа с сервера. */
export const OrderView = ({ orderKey }: IProps) => {
  const parsed = parseOrderKey(orderKey);
  if (!parsed?.id) {
    return (
      <OrderMessage
        title="Ссылка на приказ неверна"
        description="Проверьте адрес или найдите приказ в реестре."
      />
    );
  }
  return parsed.source === "local" ? (
    <SheetStoreContext value={ORDERS_STORE}>
      <LocalOrder id={parsed.id} />
    </SheetStoreContext>
  ) : (
    <ServerOrder orderKey={orderKey} />
  );
};
