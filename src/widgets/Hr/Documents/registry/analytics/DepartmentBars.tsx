import { formatDocumentsCount } from "../../lib";
import type { IDepartmentStat } from "./lib";

interface IProps {
  departments: IDepartmentStat[];
}

/** Документы по подразделениям; список уже отсортирован по убыванию. */
export const DepartmentBars = ({ departments }: IProps) => {
  const max = departments[0]?.count ?? 0;
  return (
    <section>
      <h3 className="text-sm font-semibold">Документы по подразделениям</h3>
      {max === 0 ? (
        <p className="mt-2 text-[13px] text-slate-600 dark:text-slate-300">
          У выбранных сотрудников документов нет.
        </p>
      ) : (
        <>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Полная полоса — наибольшее число: {formatDocumentsCount(max)}.
          </p>
          <ul className="mt-3 space-y-3">
            {departments.map(({ key, label, count }) => (
              <li key={key}>
                <div className="flex items-baseline gap-3 text-[13px]">
                  <span className="min-w-0 flex-1 break-words">{label}</span>
                  <span className="shrink-0 tabular-nums text-slate-600 dark:text-slate-300">
                    {formatDocumentsCount(count)}
                  </span>
                </div>
                <div
                  aria-hidden
                  className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-500/15"
                >
                  <div
                    className="h-full rounded-full bg-th-accent-600 dark:bg-th-accent-500"
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};
