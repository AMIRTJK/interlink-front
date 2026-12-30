import { Check, ScrollText } from "lucide-react";
import { cn } from "@shared/lib";
import type { IOrderType } from "../catalog";
import { SECTION_TITLE_CLASS } from "./styles";

interface IProps {
  types: readonly IOrderType[];
  value: string;
  isDisabled: boolean;
  onChange: (id: string) => void;
}

/** Столбец слева от сведений; на узком экране — полоса с прокруткой вбок. */
export const OrderTypeNav = ({ types, value, isDisabled, onChange }: IProps) => (
  <div className="flex shrink-0 flex-col border-zinc-200 max-md:border-b md:w-60 md:border-r md:bg-slate-500/[0.03] dark:border-th-high">
    <h3 className={cn(SECTION_TITLE_CLASS, "px-6 pb-1 pt-4 max-md:sr-only")}>01 · Вид приказа</h3>
    <div
      role="group"
      aria-label="Вид приказа"
      className="flex min-h-0 gap-1.5 overflow-x-auto overscroll-x-contain px-4 py-2.5 sm:px-6 md:flex-1 md:flex-col md:gap-1 md:overflow-y-auto md:px-3 md:pb-4 md:pt-1"
    >
      {types.map(({ id, name }) => {
        const isActive = id === value;
        return (
          <button
            key={id}
            type="button"
            disabled={isDisabled}
            onClick={() => onChange(id)}
            aria-pressed={isActive}
            className={cn(
              "flex min-h-9 max-w-64 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-left text-[13px] leading-[18px] -outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2 disabled:cursor-default md:min-h-10 md:max-w-none",
              isActive
                ? "bg-th-accent-100 font-semibold text-th-accent-700 dark:bg-th-accent-900/50 dark:text-th-accent-300"
                : "text-slate-600 enabled:hover:bg-slate-500/10 enabled:hover:text-slate-900 dark:text-slate-300 dark:enabled:hover:text-slate-100",
              isDisabled && !isActive && "opacity-55",
            )}
          >
            <ScrollText size={15} aria-hidden className="shrink-0" />
            <span className="min-w-0 flex-1 max-md:truncate md:line-clamp-3 md:wrap-anywhere">
              {name}
            </span>
            {isActive && <Check size={15} aria-hidden className="shrink-0 max-md:hidden" />}
          </button>
        );
      })}
    </div>
  </div>
);
