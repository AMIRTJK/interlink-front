import { cn } from "@shared/lib";
import { CHIP_CLASS } from "../../../Documents/document/model";
import type { IOrderItem } from "../../model";
import { ORDER_STATUS_META } from "../../ordersStore";

interface IProps {
  order: Pick<IOrderItem, "status" | "rawStatus">;
  className?: string;
}

/** Статус портала; незнакомый статус сервера показываем как пришёл. */
export const OrderStatus = ({ order: { status, rawStatus }, className }: IProps) => {
  const meta = ORDER_STATUS_META[status ?? "draft"];
  const label = rawStatus || (status ? meta.label : "Статус неизвестен");
  return (
    <span className={cn(CHIP_CLASS, meta.chip, className)}>
      <span className="truncate">{label}</span>
    </span>
  );
};
