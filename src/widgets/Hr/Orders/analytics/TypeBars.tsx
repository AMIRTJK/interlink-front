import type { IOrderStat } from "./lib";

interface IProps {
  types: IOrderStat[];
  total: number;
}

/** Приказы по видам; список уже отсортирован по убыванию. */
export const TypeBars = ({ types, total }: IProps) => (
  <section>
    <h3 className="text-sm font-semibold">По видам приказов</h3>
    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
      Полоса показывает долю вида среди всех посчитанных приказов.
    </p>
    <ul className="mt-3 space-y-3">
      {types.map(({ key, label, count }) => (
        <li key={key}>
          <div className="flex items-baseline gap-3 text-[13px]">
            <span className="min-w-0 flex-1 wrap-anywhere">{label}</span>
            <span className="shrink-0 tabular-nums text-slate-600 dark:text-slate-300">
              {count}
            </span>
          </div>
          <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-500/15">
            <div
              className="h-full rounded-full bg-th-accent-600 dark:bg-th-accent-500"
              style={{ width: `${(count / total) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  </section>
);
