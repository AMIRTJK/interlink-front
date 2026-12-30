import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@shared/lib";

interface IProps<T extends string> {
  label: string;
  items: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Растянуть вкладки на всю ширину карточки. */
  isStretched?: boolean;
}

/** Ряд вкладок с переезжающей плашкой; на узком экране прокручивается. */
export const PillTabs = <T extends string>({
  label,
  items,
  value,
  onChange,
  isStretched,
}: IProps<T>) => {
  const id = useId();
  const isReducedMotion = useReducedMotion();
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "hr-analytics__no-print flex max-w-full gap-1 overflow-x-auto",
        isStretched && "rounded-xl bg-slate-500/8 p-1 dark:bg-th-base/50",
      )}
    >
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(item.value)}
            className={cn(
              "relative shrink-0 cursor-pointer whitespace-nowrap px-3 text-xs font-medium -outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2",
              isStretched ? "h-7 rounded-lg" : "h-8 rounded-full",
              isActive
                ? "text-white"
                : "text-slate-600 hover:text-th-accent-600 dark:text-slate-300 dark:hover:text-th-accent-400",
            )}
          >
            {isActive && (
              <motion.span
                layoutId={`${id}-pill`}
                transition={
                  isReducedMotion ? { duration: 0 } : { duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }
                }
                className={cn(
                  "absolute inset-0 bg-th-accent-600",
                  isStretched ? "rounded-lg" : "rounded-full",
                )}
              />
            )}
            <span className="relative">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
