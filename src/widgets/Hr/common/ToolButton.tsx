import type { Ref } from "react";
import type { LucideIcon } from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { TOOL_SURFACE_CLASS } from "../Employees/model";
import "../Employees/toolbar.css";

interface IProps {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  /** Точка на кнопке: отбор применён. */
  isMarked?: boolean;
  /** Кнопка-переключатель: включён ли режим. */
  isPressed?: boolean;
  /** Кнопка выпадающей панели: раскрыта ли она. */
  isExpanded?: boolean;
}

const getPopupKind = (isPressed?: boolean, isExpanded?: boolean) => {
  if (isExpanded !== undefined) return "menu";
  return isPressed === undefined ? "dialog" : undefined;
};

/** Круглая кнопка панели управления списком. */
export const ToolButton = ({
  ref,
  label,
  icon: Icon,
  onClick,
  isMarked = false,
  isPressed,
  isExpanded,
}: IProps) => (
  <Tooltip title={isExpanded ? "" : label}>
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={isMarked ? `${label}, применён` : label}
      aria-haspopup={getPopupKind(isPressed, isExpanded)}
      aria-expanded={isExpanded}
      aria-pressed={isPressed}
      className={cn(
        TOOL_SURFACE_CLASS,
        "employees-tool employees-tool--lift relative flex size-9 shrink-0 cursor-pointer items-center justify-center outline-offset-2 outline-th-accent-500 focus-visible:outline-2",
        (isPressed || isExpanded) &&
          "border-th-accent-500 text-th-accent-600 dark:border-th-accent-500 dark:text-th-accent-400",
      )}
    >
      <Icon size={16} strokeWidth={1.75} aria-hidden />
      <If is={isMarked}>
        <span className="absolute right-0.5 top-0.5 size-2 rounded-full bg-th-accent-600 dark:bg-th-accent-400" />
      </If>
    </button>
  </Tooltip>
);
