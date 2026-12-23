import { CircleAlert, CloudCheck, CloudOff, CloudUpload, Pencil, RotateCw, type LucideIcon } from "lucide-react";
import { cn } from "@shared/lib";
import { COMMON_TEXTS } from "@shared/config";
import { Tooltip } from "@shared/ui";
import { getSaveStatus, type ISaveStatus } from "../../lib/saveStatus";
import type { INotePage, ISaveState } from "../../model";
import { FOCUS_RING, QUIET_BUTTON } from "../common/styles";

const ICONS: Record<ISaveStatus["kind"], LucideIcon> = {
  draft: Pencil,
  saving: CloudUpload,
  saved: CloudCheck,
  warning: CloudOff,
  error: CircleAlert,
};

const TONES: Record<ISaveStatus["kind"], string> = {
  draft: "text-slate-600 dark:text-slate-300",
  saving: "text-slate-600 dark:text-slate-300",
  saved: "text-slate-600 dark:text-slate-300",
  warning: "text-amber-800 dark:text-amber-300",
  error: "font-semibold text-red-700 dark:text-red-300",
};

interface IProps {
  page: INotePage;
  state: ISaveState | undefined;
  isCompact: boolean;
  onRetry: () => void;
}

export const SaveStatus = ({ page, state, isCompact, onRetry }: IProps) => {
  const { kind, label, hint, canRetry } = getSaveStatus(page, state);
  const Icon = ICONS[kind];

  return (
    <div className="flex items-center gap-2">
      <Tooltip title={hint}>
        <span
          role="status"
          tabIndex={0}
          className={cn("flex items-center gap-1.5 whitespace-nowrap rounded text-[13px]", TONES[kind], FOCUS_RING)}
        >
          <Icon size={16} aria-hidden />
          <span className={cn(isCompact && kind === "saved" && "sr-only")}>{label}</span>
        </span>
      </Tooltip>
      {canRetry && (
        <button type="button" onClick={onRetry} className={cn(QUIET_BUTTON, FOCUS_RING)}>
          <RotateCw size={14} aria-hidden />
          {COMMON_TEXTS.retry}
        </button>
      )}
    </div>
  );
};
