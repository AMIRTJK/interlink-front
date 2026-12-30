import { DocumentSkeleton } from "../../Documents/document/ui/DocumentSkeleton";
import { useLocalOrder } from "../api";
import { OrderSheet } from "./OrderSheet";
import { OrderMessage } from "./ui/OrderMessage";

/** Приказ временного хранилища. */
export const LocalOrder = ({ id }: { id: string }) => {
  const { data: order, isLoading, refetch } = useLocalOrder(id);

  if (isLoading) return <DocumentSkeleton />;
  if (order === undefined) {
    return (
      <OrderMessage
        title="Не удалось открыть приказ"
        description="Браузер не отдал сохранённые данные. Проверьте, не открыто ли приватное окно."
        onRetry={() => void refetch()}
      />
    );
  }
  if (order === null) {
    return (
      <OrderMessage
        title="Приказ не найден"
        description="Возможно, его удалили или создали в другом браузере."
      />
    );
  }
  return <OrderSheet order={order} onRefresh={() => void refetch()} />;
};
