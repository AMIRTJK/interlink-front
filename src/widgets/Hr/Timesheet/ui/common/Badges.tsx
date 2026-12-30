import { cn } from "@shared/lib";
import { NO_API_LABEL, PERIOD_STATE_META, SHEET_STATUS_META, type TPeriodState, type TSheetStatus } from "../../model";

const BADGE =
  "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold";

export const SheetStatusBadge = ({ status }: { status: TSheetStatus | null }) => (
  <span className={cn(BADGE, SHEET_STATUS_META[status ?? "draft"].badge)}>
    {status ? SHEET_STATUS_META[status].label : `Статус: ${NO_API_LABEL}`}
  </span>
);

export const PeriodStateBadge = ({ state, className }: { state: TPeriodState | null; className?: string }) => (
  <span className={cn(BADGE, PERIOD_STATE_META[state ?? "collecting"].badge, className)}>
    {state ? PERIOD_STATE_META[state].label : `Статус: ${NO_API_LABEL}`}
  </span>
);
