import { lazy, Suspense } from "react";
import { AnimatePresence } from "framer-motion";
import { COMMON_TEXTS } from "@shared/config";
import { ConfirmDialog } from "../../../Settings/common";
import { formatOrderNumber } from "../../lib";
import type { ILocalOrder, IOrderItem } from "../../model";
import type { TRegistryDialog } from "../model";

const CreateOrderDialog = lazy(() =>
  import("../../createDialog").then((m) => ({ default: m.CreateOrderDialog })),
);
const QuickViewDialog = lazy(() =>
  import("../../quickView").then((m) => ({ default: m.QuickViewDialog })),
);
const OrdersAnalyticsDialog = lazy(() =>
  import("../../analytics").then((m) => ({ default: m.OrdersAnalyticsDialog })),
);
const ServerOrderView = lazy(() =>
  import("./ServerOrderView").then((m) => ({ default: m.ServerOrderView })),
);
const ServerOrderForm = lazy(() =>
  import("./ServerOrderForm").then((m) => ({ default: m.ServerOrderForm })),
);

interface IProps {
  dialog: TRegistryDialog | null;
  orders: IOrderItem[];
  /** Все отобранные, а не страница: по ним считается аналитика. */
  selectedOrders: IOrderItem[];
  isSelection: boolean;
  isIncomplete: boolean;
  onClose: () => void;
  onCreated: (orders: ILocalOrder[]) => void;
  onRemove: (id: string) => void;
}

/** Окна реестра; открыто не больше одного, тяжёлые грузятся при открытии. */
export const RegistryDialogs = ({
  dialog,
  orders,
  selectedOrders,
  isSelection,
  isIncomplete,
  onClose,
  onCreated,
  onRemove,
}: IProps) => {
  const kind = dialog?.kind;
  const target =
    dialog && "key" in dialog ? orders.find(({ key }) => key === dialog.key) : undefined;
  const viewed = kind === "view" ? target : undefined;
  const removing = kind === "remove" ? target?.local : null;

  return (
    <AnimatePresence>
      {kind === "create" && (
        <Suspense key="create" fallback={null}>
          <CreateOrderDialog onClose={onClose} onCreated={onCreated} />
        </Suspense>
      )}
      {kind === "analytics" && (
        <Suspense key="analytics" fallback={null}>
          <OrdersAnalyticsDialog
            orders={selectedOrders}
            isSelection={isSelection}
            isIncomplete={isIncomplete}
            onClose={onClose}
          />
        </Suspense>
      )}
      {kind === "serverForm" && (
        <Suspense key="server-form" fallback={null}>
          <ServerOrderForm
            serverCount={orders.filter(({ source }) => source === "server").length}
            onClose={onClose}
          />
        </Suspense>
      )}
      {viewed?.local && (
        <Suspense key="quick-view" fallback={null}>
          <QuickViewDialog order={viewed} onClose={onClose} />
        </Suspense>
      )}
      {viewed?.server && (
        <Suspense key="server-view" fallback={null}>
          <ServerOrderView record={viewed.server} onClose={onClose} />
        </Suspense>
      )}
      {removing && (
        <ConfirmDialog
          key="remove"
          title="Удалить черновик?"
          text={`${formatOrderNumber(removing.number)} «${removing.title}» будет удалён вместе с версиями и файлами. Вернуть его не получится, а номер не достанется другому приказу.`}
          confirmText={COMMON_TEXTS.delete}
          onConfirm={() => onRemove(removing.id)}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
};
