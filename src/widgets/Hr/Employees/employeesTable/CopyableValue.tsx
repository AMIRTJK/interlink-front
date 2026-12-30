import type { MouseEvent } from "react";
import { Copy } from "lucide-react";
import { Tooltip } from "@shared/ui";

interface IProps {
  value: string;
  copyLabel: string;
  /** Без обработчика значение показывается без кнопки. */
  onCopy?: (event: MouseEvent) => void;
}

export const CopyableValue = ({ value, copyLabel, onCopy }: IProps) => (
  <div className="flex min-w-0 items-center gap-1">
    <span className="min-w-0 truncate tabular-nums">{value || "—"}</span>
    {onCopy && (
      <Tooltip title={copyLabel}>
        <button
          type="button"
          onClick={onCopy}
          aria-label={copyLabel}
          className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-slate-400 outline-th-accent-500 transition-colors hover:bg-th-accent-50 hover:text-th-accent-600 focus-visible:outline-2 dark:text-slate-400 dark:hover:bg-th-high dark:hover:text-th-accent-400"
        >
          <Copy size={13} aria-hidden />
        </button>
      </Tooltip>
    )}
  </div>
);
