import { useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { readDraft } from "../../../Documents/document/sheet/draftStorage";
import { formatDay } from "../../../EmployeePage/documentModel";
import { useLocalOrder } from "../../api";
import { formatOrderNumber, getLocalOrderKey, getOrderPath } from "../../lib";
import type { IOrderLinkState } from "../useRegistryLink";

interface IProps {
  id: string;
  linkState: IOrderLinkState;
}

const subscribeNothing = () => () => {};

/** Из какого приказа создан этот; ссылка — только пока исходный существует. */
export const SourceOrder = ({ id, linkState }: IProps) => {
  const { data: source } = useLocalOrder(id);
  // Прежний лист дописывает черновик, уже закрываясь: хранилище сверяется и после рендера.
  const hasDraft = useSyncExternalStore(subscribeNothing, () => readDraft(id) !== null);

  if (source === undefined) return null;
  return (
    <div>
      <dt className="text-slate-500 dark:text-slate-400">Создан из приказа</dt>
      <dd className="wrap-anywhere text-slate-800 dark:text-slate-100">
        {source ? (
          <Link
            to={getOrderPath(getLocalOrderKey(id))}
            state={linkState}
            className="rounded font-medium text-th-accent-700 outline-offset-2 outline-th-accent-500 hover:underline focus-visible:outline-2 dark:text-th-accent-400"
          >
            {formatOrderNumber(source.number)} от {formatDay(source.orderDate)}
          </Link>
        ) : (
          "Исходный приказ удалён"
        )}
        {source?.status === "draft" && hasDraft && (
          <p className="mt-1 text-amber-800 dark:text-amber-300">
            В нём остались ваши несохранённые правки. Откройте его, чтобы вернуть их.
          </p>
        )}
      </dd>
    </div>
  );
};
