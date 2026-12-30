import { cn } from "@shared/lib";
import { getMonthNorm, type IWorkCalendar } from "../../calendar";
import { formatHours, getRowTotals, getTrips } from "../../lib";
import { MARK_CODES, type ITimesheet, type ITimesheetRow } from "../../model";
import { INK, LINE, MUTED, TEXT, TILE } from "../common/classes";

interface IProps {
  sheet: ITimesheet;
  rows: ITimesheetRow[];
  calendar: IWorkCalendar;
}

const BLOCK = cn("rounded-3xl border bg-zinc-500/5 p-5", LINE);
const TITLE = cn("text-xs font-bold uppercase tracking-[0.18em]", TEXT);
const TRIP_HEADS = ["Сотрудник", "Календарных", "Рабочих", "Выходных и праздничных"];

export const SheetSummary = ({ sheet, rows, calendar }: IProps) => {
  const { year, month } = sheet;
  const norm = getMonthNorm(calendar, year, month);
  const hours = rows.reduce((sum, row) => sum + getRowTotals(row).hours, 0);
  const trips = getTrips(rows, year, month, calendar);
  const totals = [
    { label: "Календарных дней", value: norm.calendar },
    { label: "Рабочих дней", value: norm.working },
    { label: "Выходных и праздничных дней", value: norm.off },
    { label: "Всего часов", value: formatHours(hours), isMain: true },
  ];

  return (
    <>
      <div className="grid gap-5 p-6 lg:grid-cols-2">
        <section aria-label="Условные обозначения" className={BLOCK}>
          <h2 className={TITLE}>Условные обозначения</h2>
          <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {MARK_CODES.map(({ code, label, tone }) => (
              <li key={code} className={cn("flex items-start gap-2 text-xs leading-5", MUTED)}>
                <span
                  className={cn(
                    "grid h-5 w-8 shrink-0 place-items-center rounded-md text-[10px] font-bold",
                    TEXT,
                    tone,
                  )}
                >
                  {code}
                </span>
                — {label}
              </li>
            ))}
          </ul>
        </section>
        <section aria-label="Итоги периода" className={BLOCK}>
          <h2 className={TITLE}>Итоги периода</h2>
          <dl className="mt-4 grid grid-cols-2 gap-2">
            {totals.map(({ label, value, isMain }) => (
              <div key={label} className={cn(TILE, isMain && "bg-amber-50 dark:bg-th-high")}>
                <dt className={cn("text-xs", MUTED)}>{label}</dt>
                <dd className={cn("mt-1 text-base font-bold tabular-nums", INK)}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {trips.length > 0 && (
        <section
          aria-label="Дни командировки по сотрудникам"
          className={cn("mx-6 mb-6 border-t pt-5", LINE, TEXT)}
        >
          <h2 className="text-sm font-semibold">Дни командировки по сотрудникам</h2>
          <p className={cn("mt-1.5 max-w-3xl text-sm leading-6", MUTED)}>
            Рабочие дни «К» уже включены в общие дни и часы. Выходные в поездке показываются отдельно;
            суточные и расходы здесь не рассчитываются.
          </p>
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className={cn("border-b text-left", LINE)}>
                {TRIP_HEADS.map((head) => (
                  <th key={head} scope="col" className="px-3 py-2.5 font-semibold">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {trips.map((trip) => (
                <tr key={trip.id} className={cn("border-b", LINE)}>
                  <th scope="row" className="px-3 py-2.5 text-left font-normal">
                    {trip.name}
                  </th>
                  <td className="px-3 py-2.5 tabular-nums">{trip.calendar}</td>
                  <td className="px-3 py-2.5 tabular-nums">{trip.working}</td>
                  <td className="px-3 py-2.5 tabular-nums">{trip.weekend}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
};
