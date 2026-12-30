import type { IStaffToggleProps, IUnitViewProps } from "../model";
import { EmptyRows } from "./EmptyRows";
import { UnitCard } from "./UnitCard";

export const LevelsView = ({ rows, ...props }: IUnitViewProps & IStaffToggleProps) => {
  const depths = [...new Set(rows.map((unit) => unit.depth))].sort((a, b) => a - b);

  return (
    <div
      role="region"
      aria-label="Структура организации по уровням"
      className="overflow-x-auto pb-3"
    >
      <div className="flex min-w-max items-start gap-4">
        {depths.map((depth) => {
          const level = rows.filter((unit) => unit.depth === depth);
          return (
            <section
              key={depth}
              aria-label={`Уровень ${depth + 1}`}
              className="ui-glass w-72 shrink-0 rounded-3xl border border-zinc-200/80 bg-white/40 p-3 dark:border-th-high/50 dark:bg-th-raised/90"
            >
              <header className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold text-zinc-800 dark:text-slate-100">
                  Уровень {depth + 1}
                </h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs tabular-nums text-zinc-500 dark:bg-th-high dark:text-slate-300">
                  {level.length}
                </span>
              </header>
              <div className="space-y-3">
                {level.map((unit) => (
                  <UnitCard key={unit.id} unit={unit} {...props} isCompact />
                ))}
              </div>
            </section>
          );
        })}
        {rows.length === 0 && <EmptyRows />}
      </div>
    </div>
  );
};
