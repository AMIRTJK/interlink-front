import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, LoaderCircle } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { getLocalOrderKey, getOrderPath } from "../../lib";
import type { ILocalOrder } from "../../model";
import { useDuplicateOrder } from "../useDuplicateOrder";
import type { IOrderLinkState } from "../useRegistryLink";

interface IProps {
  order: ILocalOrder;
  linkState: IOrderLinkState;
}

const HINT =
  "Новый черновик с новым номером и сегодняшней датой по сохранённому тексту. Несохранённые правки в него не войдут и останутся в этом приказе, пока открыта вкладка.";

export const DuplicateButton = ({ order, linkState }: IProps) => {
  const navigate = useNavigate();
  const { duplicate } = useDuplicateOrder();
  const [isBusy, setIsBusy] = useState(false);

  const handleClick = async () => {
    setIsBusy(true);
    const created = await duplicate(order);
    // После успеха кнопка остаётся занятой до перехода: ещё один клик создал бы второй приказ.
    if (created) navigate(getOrderPath(getLocalOrderKey(created.id)), { state: linkState });
    else setIsBusy(false);
  };

  return (
    <Tooltip title={HINT}>
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={isBusy}
        className={cn(SECONDARY_BUTTON_CLASS, "h-9 px-4 text-[13px] disabled:opacity-50")}
      >
        {isBusy ? (
          <LoaderCircle size={15} className="animate-spin motion-reduce:animate-none" aria-hidden />
        ) : (
          <Copy size={15} aria-hidden />
        )}
        Создать на основе
      </button>
    </Tooltip>
  );
};
