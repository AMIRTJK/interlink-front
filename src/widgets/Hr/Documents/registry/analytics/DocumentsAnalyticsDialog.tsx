import { EmptyState } from "@shared/ui";
import { HrDialog } from "../../../common";
import { formatDocumentsCount } from "../../lib";
import { type IRegistryRow, STATUS_COUNT_LABELS, STATUS_COUNT_ORDER } from "../model";
import { DepartmentBars } from "./DepartmentBars";
import { getSummary } from "./lib";
import { MetricCard } from "./MetricCard";

interface IProps {
  rows: IRegistryRow[];
  isSelection: boolean;
  isIncomplete: boolean;
  onClose: () => void;
}

export const DocumentsAnalyticsDialog = ({ rows, isSelection, isIncomplete, onClose }: IProps) => {
  const summary = getSummary(rows);
  return (
    <HrDialog label="Аналитика документов" onClose={onClose} className="max-w-[640px]">
      <header className="shrink-0 px-5 pb-3 pt-5 sm:px-6">
        <h2 className="pr-10 text-lg font-semibold leading-7">Аналитика документов</h2>
        <p className="text-[13px] leading-5 text-slate-600 dark:text-slate-300">
          {isSelection
            ? "Сводка по сотрудникам, найденным поиском и фильтром: считаются все документы этих сотрудников."
            : "Сводка по всем сотрудникам, включая архивных."}
        </p>
        {isIncomplete && (
          <p role="alert" className="mt-1 text-[13px] leading-5 text-rose-700 dark:text-rose-300">
            Часть документов не загрузилась, числа неполные.
          </p>
        )}
      </header>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-6 pt-1 sm:px-6">
        {rows.length === 0 ? (
          <EmptyState
            title="Считать нечего"
            description={
              isSelection
                ? "Под поиск и фильтр никто не подходит. Измените отбор в реестре."
                : "В списке пока нет сотрудников."
            }
          />
        ) : (
          <>
            <div>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <MetricCard label="Документов" value={summary.documentsCount} />
                <MetricCard label="Сотрудников" value={summary.employeesCount} />
                <MetricCard label="Есть документы" value={summary.withDocuments} />
                <MetricCard label="Нет документов" value={summary.withoutDocuments} />
                {STATUS_COUNT_ORDER.map((status) => (
                  <MetricCard
                    key={status}
                    label={STATUS_COUNT_LABELS[status]}
                    value={summary.statuses[status]}
                    status={status}
                  />
                ))}
              </dl>
              {summary.withoutStatus > 0 && (
                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Ещё {formatDocumentsCount(summary.withoutStatus)} без статуса подписания: сканы и
                  загруженные файлы.
                </p>
              )}
            </div>
            <DepartmentBars departments={summary.departments} />
          </>
        )}
      </div>
    </HrDialog>
  );
};
