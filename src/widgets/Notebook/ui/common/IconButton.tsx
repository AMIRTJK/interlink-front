import type { ComponentPropsWithRef } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { FOCUS_RING } from "./styles";

interface IProps extends Omit<ComponentPropsWithRef<"button">, "children"> {
  label: string;
  /** Подробная подсказка вместо названия. */
  hint?: string;
  Icon: LucideIcon;
  isActive?: boolean;
}

export const IconButton = ({ label, hint, Icon, isActive, className, ...rest }: IProps) => (
  <Tooltip title={hint ?? label}>
    <button
      type="button"
      aria-label={label}
      aria-pressed={isActive}
      className={cn(
        "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent text-slate-600 transition-colors hover:bg-[rgb(var(--th-overlay-rgb)/0.07)] hover:text-slate-900 disabled:cursor-default disabled:opacity-40 dark:text-slate-300 dark:hover:text-white",
        isActive &&
          "bg-[rgb(var(--th-accent-rgb)/0.16)] text-th-accent-800 dark:bg-[rgb(var(--th-accent-rgb)/0.4)] dark:text-white",
        FOCUS_RING,
        className,
      )}
      {...rest}
    >
      <Icon size={18} aria-hidden />
    </button>
  </Tooltip>
);
