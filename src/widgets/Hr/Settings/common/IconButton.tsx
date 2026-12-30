import type { ReactNode } from "react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";

interface IProps {
  label: string;
  icon: ReactNode;
  /** Не нужен кнопке `submit`: её нажатие обрабатывает форма. */
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  isDanger?: boolean;
}

/** Выше окна HrDialog (z-9998): подсказка рисуется порталом в body. */
const TOOLTIP_Z_INDEX = 10000;

export const IconButton = ({ label, icon, onClick, type = "button", disabled, isDanger }: IProps) => (
  <Tooltip title={disabled ? "" : label} zIndex={TOOLTIP_Z_INDEX}>
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-th-accent-500 transition-colors focus-visible:outline-2 disabled:cursor-default disabled:opacity-35",
        isDanger
          ? "text-slate-600 enabled:hover:bg-rose-500/10 enabled:hover:text-rose-600 dark:text-slate-300 dark:enabled:hover:text-rose-400"
          : "text-slate-600 enabled:hover:bg-slate-500/10 enabled:hover:text-th-accent-700 dark:text-slate-300 dark:enabled:hover:text-th-accent-400",
      )}
    >
      {icon}
    </button>
  </Tooltip>
);
