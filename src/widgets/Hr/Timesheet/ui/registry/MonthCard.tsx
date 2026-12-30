import { ArrowUpRight } from "lucide-react";
import { cn } from "@shared/lib";
import { formatKnown, type TPeriod } from "../../lib";
import { MONTH_NAMES, NO_API_LABEL } from "../../model";
import { PeriodStateBadge } from "../common/Badges";
import { LINE, MUTED, SURFACE, TEXT } from "../common/classes";
import { ProgressBar } from "../common/ProgressBar";
import { MonthCover } from "./MonthCover";

interface IProps {
  period: TPeriod;
  onOpen: (month: string) => void;
}

export const MonthCard = ({ period, onOpen }: IProps) => {
  const facts = [
    ["Сотрудники", formatKnown(period.summary.employees)],
    ["Часы за месяц", formatKnown(period.summary.workedHours)],
    period.isSingle
      ? ["Формат", "Общий табель"]
      : ["Подразделения", formatKnown(period.units.length)],
  ];

  return (
    <button
      type="button"
      aria-label={`Табель за ${period.title}`}
      data-period-tone={period.state ?? "none"}
      onClick={() => onOpen(period.key)}
      className={cn(
        SURFACE,
        "ts-month-card group relative grid h-full w-full grid-cols-[64px_minmax(0,1fr)] overflow-hidden rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-th-accent-500",
      )}
    >
      <span className="ts-cover-strip relative flex flex-col items-center justify-center px-2 py-6">
        <MonthCover />
      </span>
      <span className="relative block min-w-0 p-5 sm:p-6">
        <span
          aria-hidden="true"
          className="ts-month-number pointer-events-none absolute -right-1 top-10 select-none text-[100px] font-semibold leading-none tracking-tighter tabular-nums"
        >
          {period.key.slice(5)}
        </span>
        <span className="relative block">
          <span className={cn("block truncate text-2xl font-semibold tracking-tight", TEXT)}>
            {MONTH_NAMES[period.month - 1]}{" "}
            <span className={cn("text-lg font-normal", MUTED)}>{period.year}</span>
          </span>
          <PeriodStateBadge state={period.state} className="mt-2 text-xs" />
          <span className={cn("mt-5 block space-y-2.5 border-y py-4 text-sm", LINE)}>
            {facts.map(([label, value]) => (
              <span key={label} className="flex items-center justify-between gap-3">
                <span className={MUTED}>{label}</span>
                <span className={cn("font-semibold tabular-nums", TEXT)}>{value}</span>
              </span>
            ))}
          </span>
          <span className="ts-toned-progress mt-5 block">
            <span className="flex items-center justify-between gap-3 text-xs">
              <span className={MUTED}>Подписано табелей</span>
              <span className={cn("font-semibold tabular-nums", TEXT)}>
                {period.state ? `${period.approved} из ${period.total}` : NO_API_LABEL}
              </span>
            </span>
            <ProgressBar
              value={period.approved}
              total={period.total}
              label="Подписано табелей"
              className="mt-1.5"
            />
          </span>
          <span className="mt-4 flex items-center justify-between text-sm font-medium">
            <span className={MUTED}>Открыть месяц</span>
            <ArrowUpRight
              aria-hidden="true"
              className="ts-tone-text size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
            />
          </span>
        </span>
      </span>
    </button>
  );
};
