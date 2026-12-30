import { cn } from "@shared/lib";
import type { TAttentionGroup } from "./model";

interface IProps {
  counts: Record<TAttentionGroup, number>;
  /** `null` — показаны оба раздела. */
  value: TAttentionGroup | null;
  onChange: (group: TAttentionGroup | null) => void;
}

const CHIPS: { group: TAttentionGroup; label: string }[] = [
  { group: "events", label: "Сроки" },
  { group: "profiles", label: "Профили" },
];

/** Счётчики разделов; нажатие оставляет один раздел, повторное — возвращает оба. */
export const AttentionChips = ({ counts, value, onChange }: IProps) => (
  <div role="group" aria-label="Что показать" className="mt-3 flex flex-wrap gap-2">
    {CHIPS.map(({ group, label }) => {
      const isActive = group === value;
      return (
        <button
          key={group}
          type="button"
          aria-pressed={isActive}
          disabled={counts[group] === 0}
          onClick={() => onChange(isActive ? null : group)}
          className={cn(
            "h-7 cursor-pointer rounded-full px-3 text-xs font-medium tabular-nums outline-offset-1 outline-th-accent-500 transition-colors focus-visible:outline-2 disabled:cursor-default disabled:opacity-60",
            isActive
              ? "bg-th-accent-600 text-white"
              : "bg-th-accent-100 text-th-accent-800 enabled:hover:bg-th-accent-200 dark:bg-th-accent-900/60 dark:text-th-accent-200 dark:enabled:hover:bg-th-accent-900",
          )}
        >
          {label}: {counts[group]}
        </button>
      );
    })}
  </div>
);
