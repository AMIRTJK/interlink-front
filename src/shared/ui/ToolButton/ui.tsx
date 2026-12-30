import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "../Tooltip/ui";
import "./style.css";

interface IProps {
  label: string;
  icon: LucideIcon;
  /** Движение значка при наведении; работает внутри блока `ui-toolbar`. */
  motion?: "add" | "filter" | "analytics" | "settings" | "search";
  onClick?: () => void;
  className?: string;
  children?: ReactNode;
}

export const ToolButton = ({
  label,
  icon: Icon,
  motion,
  onClick,
  className,
  children,
}: IProps) => (
  <Tooltip title={label}>
    <button
      type="button"
      aria-label={label}
      data-motion={motion}
      onClick={onClick}
      className={cn(
        "ui-glass-soft relative grid size-9 place-items-center rounded-xl border border-zinc-200 bg-white text-zinc-700 shadow-xs hover:bg-zinc-100 dark:border-th-high/50 dark:bg-th-raised dark:text-slate-300 dark:hover:bg-th-high",
        className,
      )}
    >
      <Icon className="size-4" />
      {children}
    </button>
  </Tooltip>
);
