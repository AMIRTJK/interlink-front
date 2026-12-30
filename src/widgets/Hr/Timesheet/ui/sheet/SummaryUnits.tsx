import { cn } from "@shared/lib";
import { formatHours } from "../../lib";
import type { ITimesheet } from "../../model";
import { SheetStatusBadge } from "../common/Badges";
import { HOVER, LINE, MUTED, TEXT } from "../common/classes";

interface IProps {
  units: ITimesheet[];
  onOpen: (sheetId: string) => void;
}

export const SummaryUnits = ({ units, onOpen }: IProps) => (
  <section
    data-print-hide
    aria-label="Табели подразделений"
    className={cn("mx-6 mb-6 border-t pt-5", LINE, TEXT)}
  >
    <h2 className="text-sm font-semibold">Из чего складывается сводный табель</h2>
    <ul className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
      {units.map((unit) => (
        <li key={unit.id}>
          <button
            type="button"
            onClick={() => onOpen(unit.id)}
            className={cn(
              "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3 text-left",
              LINE,
              HOVER,
            )}
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{unit.title}</span>
              <span className={cn("text-xs", MUTED)}>
                {unit.employees} сотр. · {formatHours(unit.workedHours)} ч
              </span>
            </span>
            <SheetStatusBadge status={unit.status} />
          </button>
        </li>
      ))}
    </ul>
  </section>
);
