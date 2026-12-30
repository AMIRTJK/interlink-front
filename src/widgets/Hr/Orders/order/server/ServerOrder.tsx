import { DocumentSkeleton } from "../../../Documents/document/ui/DocumentSkeleton";
import { useOrders } from "../../api";
import { OrderMessage } from "../ui/OrderMessage";
import { ServerOrderView } from "./ServerOrderView";

/** Отдельной ручки для одного приказа нет: ищем его в общем списке. */
export const ServerOrder = ({ orderKey }: { orderKey: string }) => {
  const { orders, isLoading, isServerError, refetch } = useOrders();
  const item = orders.find(({ key }) => key === orderKey);

  if (item?.server) return <ServerOrderView item={item} record={item.server} />;
  if (isLoading) return <DocumentSkeleton />;
  if (isServerError) {
    return (
      <OrderMessage
        title="Не удалось загрузить приказ"
        description="Проверьте соединение и попробуйте ещё раз."
        onRetry={() => void refetch()}
      />
    );
  }
  return (
    <OrderMessage
      title="Приказ не найден"
      description="Возможно, его удалили или у вас нет к нему доступа."
    />
  );
};
