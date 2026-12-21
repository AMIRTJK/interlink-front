import React from "react";
import { cn } from "../lib/utils";
import { Tooltip } from "@shared/ui";

export const TBtn = ({
  onMouseDown,
  title,
  children,
  active,
  disabled,
}: {
  onMouseDown: (e: React.MouseEvent) => void;
  title: string;
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
}) => (
  <Tooltip title={title}>
    <span className="inline-flex flex-shrink-0">
      <button
        onMouseDown={onMouseDown}
        aria-label={title}
        disabled={disabled}
        className={cn(
          "p-1.5 rounded transition-colors flex-shrink-0",
          disabled
            ? "text-slate-300 cursor-not-allowed"
            : active
              ? "bg-th-accent-100 text-th-accent-700 dark:bg-th-accent-900/35 dark:text-th-accent-400"
              : "hover:bg-slate-100 text-slate-500 hover:text-slate-800 dark:hover:bg-th-high dark:text-slate-400 dark:hover:text-slate-100",
        )}
      >
        {children}
      </button>
    </span>
  </Tooltip>
);
