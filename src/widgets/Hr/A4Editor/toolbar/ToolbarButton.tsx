import type { LucideIcon } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";

interface IProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
}

export const ToolbarButton = ({ label, icon: Icon, onClick, isActive, disabled }: IProps) => (
  <Tooltip title={disabled ? "" : label} mouseEnterDelay={0.4}>
    <button
      type="button"
      // Нажатие не должно уводить фокус: команда работает с выделением на листе.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={isActive}
      className={cn(
        "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-slate-700 outline-th-accent-500 transition-colors hover:bg-slate-500/10 focus-visible:outline-2 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent dark:text-slate-200",
        isActive &&
          "bg-th-accent-500/15 text-th-accent-700 hover:bg-th-accent-500/20 dark:text-th-accent-400",
      )}
    >
      <Icon size={16} strokeWidth={1.75} aria-hidden />
    </button>
  </Tooltip>
);
