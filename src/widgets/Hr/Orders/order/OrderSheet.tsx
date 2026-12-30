import { SheetScreen } from "../../Documents/document/sheet/SheetScreen";
import { formatDay } from "../../EmployeePage/documentModel";
import { ApplySection } from "../apply";
import { formatOrderNumber } from "../lib";
import type { ILocalOrder } from "../model";
import { DuplicateButton } from "./ui/DuplicateButton";
import { OrderFacts } from "./ui/OrderFacts";
import { useRegistryLink } from "./useRegistryLink";

interface IProps {
  order: ILocalOrder;
  onRefresh: () => void;
}

export const OrderSheet = ({ order, onRefresh }: IProps) => {
  const { back, linkState } = useRegistryLink();
  return (
    <SheetScreen
      document={order}
      back={back}
      eyebrow="Редактор приказа"
      details={[
        `${formatOrderNumber(order.number)} (временный номер)`,
        order.employeeName,
        formatDay(order.orderDate),
        order.typeName,
      ]}
      note="Текст, номер, версии, статусы и файлы приказа хранятся только в этом браузере."
      organizationId={order.organizationId}
      onRefresh={onRefresh}
      headerActions={<DuplicateButton order={order} linkState={linkState} />}
      statusExtra={
        <>
          <ApplySection order={order} />
          <OrderFacts order={order} linkState={linkState} />
        </>
      }
    />
  );
};
