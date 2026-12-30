import { ArrowRight } from "lucide-react";
import type { IOrderChange } from "../model";
import { FIELD_LABELS } from "./model";

interface IProps {
  changes: (IOrderChange & { isChanged?: boolean })[];
}

/** «Было → станет» по полям карточки. */
export const ChangeList = ({ changes }: IProps) => (
  <dl className="space-y-2">
    {changes.map(({ field, from, to, isChanged = true }) => (
      <div key={field} className="min-w-0 text-xs leading-5">
        <dt className="text-slate-500 dark:text-slate-400">{FIELD_LABELS[field]}</dt>
        <dd className="wrap-anywhere text-slate-800 dark:text-slate-100">
          {isChanged ? (
            <>
              <span className="sr-only">Было: </span>
              <span className="text-slate-600 dark:text-slate-300">{from}</span>
              <ArrowRight size={12} className="mx-1.5 inline align-[-1px]" aria-hidden />
              <span className="sr-only">Новое значение: </span>
              <span className="font-semibold">{to}</span>
            </>
          ) : (
            <>
              {from}
              <span className="text-slate-500 dark:text-slate-400"> · без изменений</span>
            </>
          )}
        </dd>
      </div>
    ))}
  </dl>
);
