import type { ILocalOrder } from "../../model";
import type { IOrderLinkState } from "../useRegistryLink";
import { SourceOrder } from "./SourceOrder";

interface IProps {
  order: ILocalOrder;
  linkState: IOrderLinkState;
}

/** Сведения приказа, которых нет в шапке: основание и исходный приказ. */
export const OrderFacts = ({ order: { basis, sourceId }, linkState }: IProps) => {
  if (!basis && !sourceId) return null;
  return (
    <dl className="space-y-3 text-xs leading-5">
      {basis && (
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Основание</dt>
          <dd className="max-h-40 overflow-y-auto whitespace-pre-line wrap-anywhere text-slate-800 dark:text-slate-100">
            {basis}
          </dd>
        </div>
      )}
      {sourceId && <SourceOrder id={sourceId} linkState={linkState} />}
    </dl>
  );
};
