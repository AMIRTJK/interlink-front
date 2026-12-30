import { cn } from "@shared/lib";
import { NoBackendNote } from "../../../common";
import { CHIP_CLASS } from "../../../Documents/document/model";
import { DocumentHeader } from "../../../Documents/document/ui/DocumentHeader";
import { formatDay } from "../../../EmployeePage/documentModel";
import { PANEL_CLASS } from "../../../EmployeePage/model";
import { formatOrderNumber } from "../../lib";
import type { IOrderItem } from "../../model";
import { ORDER_STATUS_META } from "../../ordersStore";
import type { IOrderRecord } from "../../server/model";
import { useRegistryLink } from "../useRegistryLink";
import { OrderAttachments } from "./OrderAttachments";
import { ServerOrderFacts } from "./ServerOrderFacts";
import { ServerOrderText } from "./ServerOrderText";

interface IProps {
  item: IOrderItem;
  record: IOrderRecord;
}

/** Приказ сервера: сведения без правки. */
export const ServerOrderView = ({ item, record }: IProps) => {
  const { back } = useRegistryLink();
  const meta = ORDER_STATUS_META[item.status ?? "draft"];
  const statusLabel = item.rawStatus || (item.status ? meta.label : "");

  return (
    <div className="mx-auto w-full max-w-[1230px] space-y-4 py-2">
      <DocumentHeader
        back={back}
        eyebrow="Приказ"
        title={item.title}
        details={[
          formatOrderNumber(item.number),
          item.employeeName === "—" ? "" : item.employeeName,
          item.date && formatDay(item.date),
        ]}
        chips={statusLabel && <span className={cn(CHIP_CLASS, meta.chip)}>{statusLabel}</span>}
      />
      <NoBackendNote>
        Этот приказ хранится на сервере, и здесь его можно только посмотреть: менять текст и статус
        таких приказов сервер пока не умеет.
      </NoBackendNote>
      <section
        aria-label="Сведения о приказе"
        className={cn(
          PANEL_CLASS,
          "grid gap-6 p-4 shadow-sm sm:p-6 lg:grid-cols-[290px_minmax(0,1fr)]",
        )}
      >
        <ServerOrderFacts item={item} record={record} />
        <div className="min-w-0 space-y-6">
          <ServerOrderText basis={record.basis} points={record.points} />
          <OrderAttachments attachments={record.attachments} />
        </div>
      </section>
    </div>
  );
};
