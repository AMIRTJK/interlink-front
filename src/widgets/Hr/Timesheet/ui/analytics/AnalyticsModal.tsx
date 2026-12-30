import { BarChart3 } from "lucide-react";
import { cn } from "@shared/lib";
import { FormDialog } from "../../../Form";
import { formatHours, formatKnown } from "../../lib";
import type { TTimesheetData } from "../../api/useTimesheetData";
import { NO_API_LABEL, UNKNOWN_VALUE } from "../../model";
import { INK, LINE, MUTED, TEXT } from "../common/classes";
import { AnalyticsCharts } from "./AnalyticsCharts";
import { buildAnalytics } from "./buildAnalytics";

interface IProps {
  year: number;
  data: TTimesheetData;
  onClose: () => void;
}

export const AnalyticsModal = ({ year, data, onClose }: IProps) => {
  const analytics = buildAnalytics(data, year);
  const { totals, hasRows } = analytics;
  const stats = [
    {
      label: "Отработано часов",
      value: formatKnown(totals.hours),
      note: `норма ${formatKnown(totals.norm)}`,
    },
    {
      label: "Выполнение нормы",
      value: totals.norm > 0 ? `${Math.round((totals.hours / totals.norm) * 100)}%` : UNKNOWN_VALUE,
      note: "факт к норме календаря",
    },
    {
      label: "Сотрудников в среднем",
      value: formatKnown(totals.averageEmployees),
      note: "за месяц",
    },
    {
      label: "Дней отсутствия",
      value: hasRows ? totals.absent : UNKNOWN_VALUE,
      note: hasRows ? `${formatHours(totals.absenceRate)}% рабочих дней` : "доля рабочих дней",
    },
    {
      label: "Дней командировок",
      value: hasRows ? totals.trips : UNKNOWN_VALUE,
      note: "отметки «К»",
    },
    {
      label: "Закрыто месяцев",
      value: UNKNOWN_VALUE,
      note: NO_API_LABEL,
    },
  ];

  return (
    <FormDialog width="min(96vw, 1560px)" onClose={onClose}>
      <header className={cn("flex items-center gap-3 border-b py-4 pl-5 pr-14 sm:pl-7", LINE)}>
        <span
          className={cn("grid size-9 shrink-0 place-items-center rounded-xl bg-th-accent-500/10", INK)}
        >
          <BarChart3 className="size-4" />
        </span>
        <div className="min-w-0">
          <h2 className={cn("text-lg font-semibold leading-tight", TEXT)}>
            Аналитика табелей · {year}
          </h2>
          <p className={cn("text-xs", MUTED)}>
            Часы, численность, отсутствия и ход подписания по всем табелям года.
          </p>
        </div>
      </header>
      <div className="h-[calc(88dvh-4.25rem)] overflow-y-auto bg-zinc-500/5 p-4 sm:p-6">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {stats.map(({ label, value, note }) => (
            <div key={label} className={cn("ui-glass-soft rounded-2xl border bg-white p-3.5 dark:bg-th-raised", LINE)}>
              <dt className={cn("text-xs", MUTED)}>{label}</dt>
              <dd className={cn("mt-1 text-2xl font-semibold tabular-nums", INK)}>{value}</dd>
              <dd className={cn("mt-0.5 text-[11px]", MUTED)}>{note}</dd>
            </div>
          ))}
        </dl>
        <AnalyticsCharts data={analytics} />
      </div>
    </FormDialog>
  );
};
