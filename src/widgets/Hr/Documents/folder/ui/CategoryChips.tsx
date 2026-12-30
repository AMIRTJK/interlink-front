import { cn } from "@shared/lib";
import type { ICategoryCount } from "../lib";
import { ALL_CATEGORIES } from "../model";

interface IProps {
  categories: ICategoryCount[];
  total: number;
  active: string;
  onChange: (id: string) => void;
}

/** Отбор по категории; на узком экране полоса прокручивается. */
export const CategoryChips = ({ categories, total, active, onChange }: IProps) => (
  <div
    role="group"
    aria-label="Категории документов"
    className="-mx-1 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden"
  >
    {[{ id: ALL_CATEGORIES, label: "Все", count: total }, ...categories].map(
      ({ id, label, count }) => {
        const isActive = id === active;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={isActive}
            className={cn(
              "inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 text-[13px] font-medium outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2",
              isActive
                ? "border-th-accent-600 bg-th-accent-600 text-white"
                : "ui-glass-soft border-zinc-200 bg-white text-slate-700 hover:border-th-accent-500/50 hover:text-th-accent-700 dark:border-th-high dark:bg-th-raised dark:text-slate-200 dark:hover:text-th-accent-400",
            )}
          >
            {label}
            <span
              className={cn(
                "text-xs tabular-nums",
                isActive ? "text-white/85" : "text-slate-500 dark:text-slate-400",
              )}
            >
              {count}
            </span>
          </button>
        );
      },
    )}
  </div>
);
