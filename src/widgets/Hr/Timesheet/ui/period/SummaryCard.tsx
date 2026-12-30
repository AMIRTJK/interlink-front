import { ArrowUpRight, Sigma } from "lucide-react";
import { cn } from "@shared/lib";
import { formatKnown, type TPeriod } from "../../lib";
import { NO_API_LABEL } from "../../model";
import { SheetStatusBadge } from "../common/Badges";
import { MUTED, SURFACE, TEXT } from "../common/classes";

const getDescription = (period: TPeriod) => {
  if (period.isSingle) return "Один табель для всей организации.";
  if (period.state === "closed") return "Месяц закрыт. Табели доступны для просмотра и выгрузки.";
  if (period.state === "approval") return "Сводный табель на утверждении у кадров и руководителя.";
  return period.units.length > 0
    ? `Все сотрудники месяца. Подразделений: ${period.units.length}.`
    : "В этом месяце сервер не вернул ни одного сотрудника.";
};

interface IProps {
  period: TPeriod;
  onOpen: (sheetId: string) => void;
}

export const SummaryCard = ({ period, onOpen }: IProps) => {
  const { summary } = period;
  const metrics = [
    ["Сотрудники", formatKnown(summary.employees)],
    ["Отработано дней", formatKnown(summary.workedDays)],
    ["Часы за месяц", formatKnown(summary.workedHours)],
    ["Подписи сводного", summary.status ? `${summary.stepsSigned} / ${summary.stepsTotal}` : NO_API_LABEL],
  ];

  return (
    <section aria-label="Общий табель" className={cn(SURFACE, "overflow-hidden rounded-2xl")}>
      <div className="grid items-center gap-5 p-6 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="flex min-w-0 items-start gap-4">
          <span className="ts-unit-icon grid size-14 shrink-0 place-items-center rounded-2xl">
            <Sigma className="size-6" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className={cn("text-xl font-semibold tracking-tight sm:text-2xl", TEXT)}>
                {summary.title}
              </h2>
              <SheetStatusBadge status={summary.status} />
            </div>
            <p className={cn("mt-2 text-sm leading-relaxed", MUTED)}>{getDescription(period)}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpen(summary.id)}
          className="ts-primary-open inline-flex items-center justify-center gap-3 rounded-xl px-5 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-th-accent-500"
        >
          Открыть {period.isSingle ? "общий" : "сводный"} табель
          <ArrowUpRight className="size-4" />
        </button>
      </div>
      <dl className="ts-centered-metrics grid grid-cols-2 px-4 pb-6 pt-2 sm:grid-cols-4">
        {metrics.map(([label, value]) => (
          <div key={label} className="relative px-3 py-4 text-center">
            <dt className={cn("text-sm", MUTED)}>{label}</dt>
            <dd className={cn("mt-2 text-3xl font-semibold tracking-tight tabular-nums", TEXT)}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
