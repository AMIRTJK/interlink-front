import type { IUnit } from "../model";

interface IProps {
  roots: IUnit[];
  all: IUnit[];
}

export const StatPills = ({ roots, all }: IProps) => {
  const planned = roots.reduce((total, unit) => total + unit.planned, 0);
  const staff = roots.reduce((total, unit) => total + unit.staff, 0);
  const stats: [string, string | number][] = [
    ["Элементов структуры", all.length],
    ["Штатных единиц", planned],
    ["Сотрудников в структуре", staff],
    ["Вакансий", Math.max(0, planned - staff)],
    ["Подведомственных организаций", all.filter((unit) => unit.kind === "subsidiary").length],
  ];

  return (
    <dl className="mt-6 flex flex-wrap justify-center gap-2">
      {stats.map(([label, value]) => (
        <div
          key={label}
          className="ui-glass-soft flex items-baseline gap-2 rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-sm shadow-xs dark:border-th-high/50 dark:bg-th-raised"
        >
          <dd className="font-semibold tabular-nums text-th-accent-600 dark:text-th-accent-400">
            {value}
          </dd>
          <dt className="text-xs text-zinc-500 dark:text-slate-400">{label}</dt>
        </div>
      ))}
    </dl>
  );
};
