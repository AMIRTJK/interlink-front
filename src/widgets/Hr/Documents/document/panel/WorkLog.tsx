import { useContext } from "react";
import { cn } from "@shared/lib";
import { formatDay } from "../../../EmployeePage/documentModel";
import type { IStatusEvent } from "../../model";
import { SheetStoreContext } from "../../store";
import { formatMoment } from "../lib";

/** Кто и когда менял статус; последнее — сверху. */
export const WorkLog = ({ history }: { history: IStatusEvent[] }) => {
  const { statusMeta } = useContext(SheetStoreContext);
  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
        Ход работы
      </h3>
      {history.length === 0 ? (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">Статус ещё не менялся.</p>
      ) : (
        <ol className="mt-2 max-h-72 space-y-3 overflow-y-auto">
          {history.toReversed().map(({ id, status, at, author, reason, signer, signedOn }) => (
            <li key={id} className="flex gap-2.5">
              <span
                className={cn("mt-1.5 size-2 shrink-0 rounded-full", statusMeta[status].dot)}
                aria-hidden
              />
              <div className="min-w-0 text-xs leading-5">
                <p className="font-medium text-slate-800 dark:text-slate-100">
                  {statusMeta[status].label}
                </p>
                <p className="wrap-anywhere text-slate-600 dark:text-slate-300">
                  {author} · {formatMoment(at)}
                </p>
                {signer && (
                  <p className="wrap-anywhere text-slate-600 dark:text-slate-300">
                    Подписал: {signer}
                    {signedOn && `, ${formatDay(signedOn)}`}
                  </p>
                )}
                {reason && (
                  <p className="whitespace-pre-line wrap-anywhere text-slate-600 dark:text-slate-300">
                    Причина: {reason}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};
