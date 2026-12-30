import { cn } from "@shared/lib";
import { CARD_CLASS } from "../../../Settings/common/styles";
import type { TDocumentStatus } from "../../model";

interface IProps {
  label: string;
  value: number;
  /** Показатель статуса красится его цветом, остальные — цветом темы. */
  status?: TDocumentStatus;
}

const STATUS_VALUE_CLASS: Record<TDocumentStatus, string> = {
  signed: "text-emerald-700 dark:text-emerald-400",
  on_signing: "text-amber-700 dark:text-amber-400",
  draft: "text-slate-600 dark:text-slate-300",
  cancelled: "text-rose-700 dark:text-rose-400",
};

export const MetricCard = ({ label, value, status }: IProps) => (
  <div className={cn(CARD_CLASS, "min-w-0 px-4 py-3")}>
    <dt className="truncate text-xs text-slate-600 dark:text-slate-300">{label}</dt>
    <dd
      className={cn(
        "mt-1 text-[28px] font-bold leading-9 tabular-nums",
        status ? STATUS_VALUE_CLASS[status] : "text-th-accent-600 dark:text-th-accent-400",
      )}
    >
      {value}
    </dd>
  </div>
);
