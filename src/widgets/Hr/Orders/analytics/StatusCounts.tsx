import { cn } from "@shared/lib";
import { CHIP_CLASS } from "../../Documents/document/model";
import type { IOrderStat, IStatusStat } from "./lib";

interface IProps {
  statuses: IStatusStat[];
  /** Статусы сервера, посчитанные вместе с «Подписан». */
  renamed: IOrderStat[];
}

export const StatusCounts = ({ statuses, renamed }: IProps) => (
  <section>
    <h3 className="text-sm font-semibold">По статусам</h3>
    <ul className="mt-3 flex flex-wrap gap-2">
      {statuses.map(({ key, label, chip, count }) => (
        <li
          key={key}
          className="ui-glass-soft flex min-w-0 max-w-full items-center gap-2 rounded-full border border-zinc-200 bg-white py-1 pl-1.5 pr-3 dark:border-th-high dark:bg-th-raised"
        >
          <span className={cn(CHIP_CLASS, "block min-w-0 shrink truncate", chip)}>{label}</span>
          <span className="shrink-0 text-[13px] font-medium tabular-nums">{count}</span>
        </li>
      ))}
    </ul>
    {renamed.length > 0 && (
      <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
        Вместе с подписанными посчитаны{" "}
        {renamed.map(({ label, count }) => `«${label}» — ${count}`).join(", ")}.
      </p>
    )}
  </section>
);
