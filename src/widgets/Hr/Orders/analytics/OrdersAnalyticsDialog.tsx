import { EmptyState } from "@shared/ui";
import { HrDialog } from "../../common";
import { MetricCard } from "../../Documents/registry/analytics/MetricCard";
import { formatOrdersCount } from "../lib";
import type { IOrderItem } from "../model";
import { getSummary } from "./lib";
import { StatusCounts } from "./StatusCounts";
import { TypeBars } from "./TypeBars";

interface IProps {
  /** Все приказы под текущим отбором, а не страница реестра. */
  orders: IOrderItem[];
  isSelection: boolean;
  isIncomplete: boolean;
  onClose: () => void;
}

const getEmptyText = (isSelection: boolean, isIncomplete: boolean) => {
  if (isSelection) return "Под поиск и фильтры приказов нет. Измените отбор в реестре.";
  if (isIncomplete) return "Приказы не загрузились. Закройте окно и повторите загрузку в реестре.";
  return "В реестре пока нет приказов.";
};

export const OrdersAnalyticsDialog = ({ orders, isSelection, isIncomplete, onClose }: IProps) => {
  const summary = getSummary(orders);
  return (
    <HrDialog label="Аналитика приказов" onClose={onClose} className="max-w-[640px]">
      <header className="shrink-0 px-5 pb-3 pt-5 sm:px-6">
        <h2 className="pr-10 text-lg font-semibold leading-7">Аналитика приказов</h2>
        <p className="text-[13px] leading-5 text-slate-600 dark:text-slate-300">
          {isSelection
            ? "Считаются все приказы, найденные поиском и фильтрами, а не только открытая страница."
            : "Считаются все приказы реестра, а не только открытая страница."}
        </p>
        {isIncomplete && (
          <p role="alert" className="mt-1 text-[13px] leading-5 text-rose-700 dark:text-rose-300">
            Часть приказов не загрузилась, числа неполные.
          </p>
        )}
      </header>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-6 pt-1 sm:px-6">
        {orders.length === 0 ? (
          <EmptyState
            title="Считать нечего"
            description={getEmptyText(isSelection, isIncomplete)}
          />
        ) : (
          <>
            <div>
              <dl className="grid grid-cols-2 gap-3 *:first:col-span-2 sm:grid-cols-3 sm:*:first:col-span-1">
                <MetricCard label="Приказов" value={summary.ordersCount} />
                <MetricCard label="Сотрудников" value={summary.employeesCount} />
                <MetricCard label="Подразделений" value={summary.departmentsCount} />
              </dl>
              {summary.withoutDepartment > 0 && (
                <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Подразделение неизвестно: {formatOrdersCount(summary.withoutDepartment)}. В показателе
                  «Подразделений» это не учтено.
                </p>
              )}
            </div>
            <TypeBars types={summary.types} total={summary.ordersCount} />
            <StatusCounts statuses={summary.statuses} renamed={summary.renamed} />
          </>
        )}
      </div>
    </HrDialog>
  );
};
