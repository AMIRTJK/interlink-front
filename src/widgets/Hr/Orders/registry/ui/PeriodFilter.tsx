import { useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { cn } from "@shared/lib";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { formatPeriod } from "../lib";
import type { IPeriod } from "../model";
import { FilterPopover } from "./FilterPopover";
import { ACTIVE_PILL_CLASS, IDLE_PILL_CLASS, PILL_CLASS } from "./pillStyles";
import { PeriodFields } from "./PeriodFields";

interface IProps {
  period: IPeriod;
  onChange: (patch: Partial<IPeriod>) => void;
}

/** Быстрый отбор по дате приказов. */
export const PeriodFilter = ({ period, onChange }: IProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const label = formatPeriod(period);

  return (
    <FilterPopover
      title="Дата приказов"
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      triggerRef={triggerRef}
      trigger={
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-label={label ? `Дата приказов: ${label}` : undefined}
          className={cn(PILL_CLASS, isOpen || label ? ACTIVE_PILL_CLASS : IDLE_PILL_CLASS)}
        >
          <CalendarDays size={14} className="shrink-0" aria-hidden />
          <span className="truncate tabular-nums">{label || "Дата приказов"}</span>
        </button>
      }
    >
      <PeriodFields period={period} onChange={onChange} />
      <button
        type="button"
        onClick={() => onChange({ from: "", to: "" })}
        aria-disabled={!label}
        className={cn(
          SECONDARY_BUTTON_CLASS,
          "h-9 w-full aria-disabled:cursor-default aria-disabled:opacity-60",
        )}
      >
        Все даты
      </button>
    </FilterPopover>
  );
};
