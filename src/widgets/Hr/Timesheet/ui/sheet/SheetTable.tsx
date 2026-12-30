import { Fragment } from "react";
import { cn } from "@shared/lib";
import { dateKey, daysInMonth, getDayNorm, type IWorkCalendar } from "../../calendar";
import { getMonthTitle, groupRowsBySection } from "../../lib";
import type { ITimesheet } from "../../model";
import { MUTED } from "../common/classes";
import type { IEntryCell } from "./EntryModal";
import { SheetRow } from "./SheetRow";
import type { TSheetRows } from "./useSheetRows";

interface IProps {
  sheet: ITimesheet;
  calendar: IWorkCalendar;
  isEditable: boolean;
  sheetRows: TSheetRows;
  onOpenDay: (cell: IEntryCell) => void;
}

const EXTRA_COLUMNS = 5;
const HEAD = "bg-th-accent-700 py-3.5 font-bold";

export const SheetTable = ({ sheet, calendar, isEditable, sheetRows, onOpenDay }: IProps) => {
  const { year, month } = sheet;
  const days = Array.from({ length: daysInMonth(year, month) }, (_, index) => index + 1);
  const columns = days.length + EXTRA_COLUMNS;

  return (
    <div data-timesheet-scroll className="overflow-x-auto">
      <table
        className="w-full min-w-[1320px] border-collapse text-xs"
        aria-label={`${sheet.title}, ${getMonthTitle(year, month)}`}
      >
        <thead className="text-white">
          <tr>
            <th scope="col" className={cn(HEAD, "sticky left-0 z-2 w-10 min-w-10 px-2")}>
              №
            </th>
            <th
              scope="col"
              className={cn(HEAD, "sticky left-10 z-2 w-56 min-w-56 px-3 text-left uppercase")}
            >
              Сотрудник
            </th>
            <th scope="col" className={cn(HEAD, "w-48 min-w-48 px-3 text-left uppercase")}>
              Должность
            </th>
            {days.map((day) => {
              const isDayOff = getDayNorm(calendar, year, month, day) === 0;
              const holiday = calendar.days.get(dateKey(year, month, day))?.title;
              return (
                <th
                  key={day}
                  scope="col"
                  aria-label={`${day} число${isDayOff ? ", выходной" : ""}${holiday ? `, ${holiday}` : ""}`}
                  className={cn(HEAD, "w-8 min-w-8 px-0 tabular-nums")}
                >
                  <span className={cn(isDayOff && "opacity-45")}>{day}</span>
                </th>
              );
            })}
            <th scope="col" className={cn(HEAD, "w-14 min-w-14 px-2")}>
              Дни
            </th>
            <th scope="col" className={cn(HEAD, "w-16 min-w-16 px-2")}>
              Часы
            </th>
          </tr>
        </thead>
        <tbody>
          {sheetRows.rows.length === 0 && (
            <tr>
              <td colSpan={columns} className={cn("px-6 py-12 text-center text-sm", MUTED)}>
                В этом табеле пока нет сотрудников.
              </td>
            </tr>
          )}
          {groupRowsBySection(sheetRows.rows).map((group) => (
            <Fragment key={group.start}>
              <tr className="bg-th-accent-700 text-white">
                <th
                  scope="colgroup"
                  colSpan={columns}
                  className="px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider"
                >
                  {group.section || "Без подразделения"}
                </th>
              </tr>
              {group.rows.map((row, index) => (
                <SheetRow
                  key={row.id}
                  number={group.start + index}
                  row={row}
                  isEditable={isEditable}
                  sheetRows={sheetRows}
                  onOpenDay={onOpenDay}
                />
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};
