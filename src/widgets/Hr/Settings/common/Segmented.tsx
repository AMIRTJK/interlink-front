import type { ReactNode } from "react";
import { cn } from "@shared/lib";

export interface ISegment<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  /** Показать только иконку, подпись останется для экранного диктора. */
  isIconOnly?: boolean;
}

interface IProps<T extends string> {
  label: string;
  value: T;
  segments: readonly ISegment<T>[];
  onChange: (value: T) => void;
  isLabelHidden?: boolean;
}

/** Подписанный переключатель «одно из нескольких». */
export const Segmented = <T extends string>({
  label,
  value,
  segments,
  onChange,
  isLabelHidden,
}: IProps<T>) => (
  <div className="min-w-0">
    {!isLabelHidden && (
      <p className="mb-1 text-xs text-slate-600 dark:text-slate-300" aria-hidden>
        {label}
      </p>
    )}
    <div
      role="group"
      aria-label={label}
      className="inline-flex max-w-full items-center gap-0.5 rounded-full bg-slate-500/10 p-1"
    >
      {segments.map((segment) => (
        <button
          key={segment.value}
          type="button"
          onClick={() => onChange(segment.value)}
          aria-pressed={segment.value === value}
          aria-label={segment.isIconOnly ? segment.label : undefined}
          className={cn(
            "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-medium outline-th-accent-500 transition-colors focus-visible:outline-2",
            segment.value === value
              ? "bg-white text-th-accent-700 shadow-sm dark:bg-th-high dark:text-th-accent-400"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
          )}
        >
          {segment.icon}
          {!segment.isIconOnly && segment.label}
        </button>
      ))}
    </div>
  </div>
);
