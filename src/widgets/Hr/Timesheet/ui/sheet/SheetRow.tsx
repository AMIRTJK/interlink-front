import type { MouseEvent } from "react";
import { cn } from "@shared/lib";
import { formatHours, getMarkTone, getRowTotals } from "../../lib";
import type { ITimesheetRow } from "../../model";
import { INK, LINE, MUTED, TEXT } from "../common/classes";
import type { IEntryCell } from "./EntryModal";
import type { TSheetRows } from "./useSheetRows";

interface IProps {
  number: number;
  row: ITimesheetRow;
  isEditable: boolean;
  sheetRows: TSheetRows;
  onOpenDay: (cell: IEntryCell) => void;
}

const TOTAL = "bg-sky-50 px-2 text-center text-sm font-bold tabular-nums dark:bg-th-high";

export const SheetRow = ({ number, row, isEditable, sheetRows, onOpenDay }: IProps) => {
  const { brush, markDay, startPaint, continuePaint } = sheetRows;
  const totals = getRowTotals(row);
  const stripe = number % 2 === 1 ? "bg-amber-50 dark:bg-th-high" : "bg-white dark:bg-th-raised";

  const handleClick = (event: MouseEvent, index: number) => {
    if (brush === null) onOpenDay({ row, day: index + 1 });
    // detail = 0 — нажатие с клавиатуры; мышь уже отметила день через startPaint.
    else if (event.detail === 0) markDay(row.id, index);
  };

  return (
    <tr className={cn("border-b", LINE)}>
      <td className={cn("sticky left-0 z-1 px-2 py-0 text-center", MUTED, stripe)}>{number}</td>
      <th
        scope="row"
        className={cn(
          "sticky left-10 z-1 px-3 py-2.5 text-left text-[13px] font-semibold leading-tight",
          INK,
          stripe,
        )}
      >
        {row.fullName}
      </th>
      <td className={cn("px-3 py-2.5", TEXT, stripe)}>{row.position}</td>
      {row.marks.map((mark, index) => {
        const day = index + 1;
        return (
          <td
            key={day}
            className={cn(
              "border-l border-white p-0 text-center font-medium dark:border-th-base",
              TEXT,
              getMarkTone(mark),
            )}
          >
            {isEditable ? (
              <button
                type="button"
                aria-label={`${row.fullName}, ${day} число: ${mark || "пусто"}`}
                onPointerDown={() => startPaint(row.id, index)}
                onPointerEnter={() => continuePaint(row.id, index)}
                onClick={(event) => handleClick(event, index)}
                className={cn(
                  "block h-10 w-full touch-manipulation select-none outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-th-accent-600",
                  "hover:brightness-95",
                  brush !== null && "cursor-cell",
                )}
              >
                {mark}
              </button>
            ) : (
              <span className="block py-3">{mark}</span>
            )}
          </td>
        );
      })}
      <td className={cn(TOTAL, INK)}>{totals.days}</td>
      <td className={cn(TOTAL, INK)}>{formatHours(totals.hours)}</td>
    </tr>
  );
};
