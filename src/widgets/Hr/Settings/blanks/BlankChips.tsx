import { cn } from "@shared/lib";
import { BLANK_KIND_LABELS, type IBlank } from "./model";

const CHIP_CLASS =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-medium";

export const BlankChips = ({ blank }: { blank: IBlank }) => (
  <span className="flex flex-wrap gap-1.5">
    <span
      className={cn(
        CHIP_CLASS,
        "bg-th-accent-100/70 text-th-accent-700 dark:bg-th-accent-950/50 dark:text-th-accent-400",
      )}
    >
      {BLANK_KIND_LABELS[blank.kind]}
    </span>
    <span
      className={cn(
        CHIP_CLASS,
        blank.isActive
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/35 dark:text-emerald-400"
          : "bg-slate-500/10 text-slate-600 dark:text-slate-300",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {blank.isActive ? "Активен" : "Черновик"}
    </span>
  </span>
);
