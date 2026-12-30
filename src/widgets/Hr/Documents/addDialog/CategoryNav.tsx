import { cn } from "@shared/lib";
import type { ICategoryOption, TCategoryFilter } from "./useCatalogSelection";

interface IProps {
  categories: ICategoryOption[];
  value: TCategoryFilter;
  onChange: (value: TCategoryFilter) => void;
}

/** Столбец слева от каталога; на узком экране — полоса с прокруткой вбок. */
export const CategoryNav = ({ categories, value, onChange }: IProps) => (
  <div
    role="group"
    aria-label="Категории документов"
    className="flex shrink-0 gap-1.5 overflow-x-auto overscroll-x-contain px-4 pb-1 pt-3 sm:px-6 md:w-60 md:flex-col md:overflow-y-auto md:overscroll-contain md:py-4 md:pl-6 md:pr-2"
  >
    {categories.map(({ id, label, count }) => {
      const isActive = id === value;
      return (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={isActive}
          className={cn(
            "flex min-h-9 shrink-0 cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 py-1.5 text-left text-[13px] -outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2 md:whitespace-normal",
            isActive
              ? "bg-th-accent-100 font-semibold text-th-accent-700 dark:bg-th-accent-900/50 dark:text-th-accent-300"
              : "text-slate-600 hover:bg-slate-500/10 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100",
          )}
        >
          <span className="min-w-0">{label}</span>
          <span
            className={cn(
              "text-xs font-medium tabular-nums",
              !isActive && "text-slate-500 dark:text-slate-400",
            )}
          >
            {count}
          </span>
        </button>
      );
    })}
  </div>
);
