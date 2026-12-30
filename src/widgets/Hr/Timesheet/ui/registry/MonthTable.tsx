import { ChevronRight } from "lucide-react";
import { cn } from "@shared/lib";
import { formatKnown, type TPeriod } from "../../lib";
import { PeriodStateBadge } from "../common/Badges";
import { HOVER, INK, LINE, SURFACE, TEXT } from "../common/classes";

interface IProps {
  periods: TPeriod[];
  onOpen: (month: string) => void;
}

const HEADS = ["Месяц", "Состояние", "Табели", "Сотрудников", "Дней", "Часов", ""];
const CELL = "px-4 py-3 tabular-nums";

export const MonthTable = ({ periods, onOpen }: IProps) => (
  <div className={cn(SURFACE, "mt-6 overflow-x-auto rounded-3xl")}>
    <table className={cn("w-full min-w-[720px] text-sm", TEXT)}>
      <thead className="bg-th-accent-700 text-left text-xs uppercase tracking-wider text-white">
        <tr>
          {HEADS.map((head) => (
            <th key={head} scope="col" className="px-4 py-3 font-semibold">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {periods.map((period) => (
          <tr key={period.key} className={cn("border-t", LINE, HOVER)}>
            <th scope="row" className={cn("px-4 py-3 text-left font-semibold", INK)}>
              <button
                type="button"
                onClick={() => onOpen(period.key)}
                className="hover:underline"
              >
                {period.title}
              </button>
            </th>
            <td className="px-4 py-3">
              <PeriodStateBadge state={period.state} />
            </td>
            <td className={CELL}>
              {period.state
                ? `${period.approved} из ${period.total} подписано`
                : formatKnown(period.units.length)}
            </td>
            <td className={CELL}>{formatKnown(period.summary.employees)}</td>
            <td className={CELL}>{formatKnown(period.summary.workedDays)}</td>
            <td className={CELL}>{formatKnown(period.summary.workedHours)}</td>
            <td className="px-4 py-3 text-right">
              <button
                type="button"
                aria-label={`Открыть ${period.title}`}
                onClick={() => onOpen(period.key)}
                className={cn("inline-grid size-8 place-items-center rounded-lg", HOVER)}
              >
                <ChevronRight className="size-4" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
