import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, Copy, LoaderCircle, Printer } from "lucide-react";
import { cn } from "@shared/lib";
import { SECONDARY_BUTTON_CLASS } from "../../Settings/common";
import { getLocalOrderKey, getOrderPath } from "../lib";
import type { ILocalOrder } from "../model";
import { useDuplicateOrder } from "../order/useDuplicateOrder";

interface IProps {
  order: ILocalOrder;
  onPrint: () => void;
}

const BUTTON_CLASS = cn(SECONDARY_BUTTON_CLASS, "h-9 sm:px-4 sm:text-[13px]");

export const QuickViewActions = ({ order, onPrint }: IProps) => {
  const { search } = useLocation();
  const navigate = useNavigate();
  const { duplicate, isPending } = useDuplicateOrder();
  // Из приказа возвращаются в реестр с тем же видом и отбором.
  const state = { listSearch: search };

  const handleDuplicate = async () => {
    const created = await duplicate(order);
    if (created) navigate(getOrderPath(getLocalOrderKey(created.id)), { state });
  };

  return (
    <>
      <button type="button" onClick={onPrint} className={BUTTON_CLASS}>
        <Printer size={15} aria-hidden /> Печать / PDF
      </button>
      <button
        type="button"
        onClick={() => void handleDuplicate()}
        disabled={isPending}
        className={cn(BUTTON_CLASS, "disabled:cursor-default disabled:opacity-50")}
      >
        {isPending ? (
          <LoaderCircle size={15} className="animate-spin motion-reduce:animate-none" aria-hidden />
        ) : (
          <Copy size={15} aria-hidden />
        )}
        Создать на основе
      </button>
      <Link to={getOrderPath(getLocalOrderKey(order.id))} state={state} className={BUTTON_CLASS}>
        <ArrowUpRight size={15} aria-hidden /> Открыть редактор
      </Link>
    </>
  );
};
