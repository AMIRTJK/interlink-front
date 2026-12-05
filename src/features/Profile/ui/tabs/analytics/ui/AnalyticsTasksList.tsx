import { memo, useCallback } from "react";
import { Pagination } from "antd";
import { ChevronRight } from "lucide-react";
import { If } from "@shared/ui";
import { useAnalyticsTasksQuery } from "../api/useAnalyticsTasksQuery";
import { DETAILS_PER_PAGE, ITaskDetailsTarget } from "../detailsModel";
import { formatDetailsDate, getTaskBadges } from "../detailsLib";
import { DetailsStates } from "./DetailsStates";

interface IProps {
  target: ITaskDetailsTarget;
  page: number;
  onPageChange: (page: number) => void;
  onOpenTask: (taskId: number) => void;
}

export const AnalyticsTasksList = memo(
  ({ target, page, onPageChange, onOpenTask }: IProps) => {
    const { items, total, isLoading, isError, refetch } = useAnalyticsTasksQuery({
      status: target.status,
      priority: target.priority,
      page,
      enabled: true,
    });

    const handleRetry = useCallback(() => {
      refetch();
    }, [refetch]);

    const hasItems = items.length > 0;

    return (
      <div className="flex flex-col gap-3">
        <DetailsStates
          isLoading={isLoading}
          isError={isError}
          isEmpty={!hasItems}
          emptyTitle="Задач по этому показателю нет"
          emptyDescription="Попробуйте выбрать другой статус или приоритет."
          onRetry={handleRetry}
        />

        <If is={!isLoading && !isError && hasItems}>
          <div className="flex flex-col gap-3">
            <ul className="list-none m-0 p-0 flex flex-col gap-2 max-h-[52vh] overflow-y-auto pr-1">
              {items.map((task) => {
                const badges = getTaskBadges(task);
                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => onOpenTask(task.id)}
                      className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-white dark:bg-th-base/60 border border-zinc-200 dark:border-th-high/45 hover:bg-zinc-50 dark:hover:bg-th-high/40 hover:border-th-accent-500/50 transition-colors duration-150 cursor-pointer"
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: badges.statusColor }}
                      />
                      <span className="flex flex-col min-w-0 flex-1 gap-1">
                        <span className="text-sm font-semibold text-zinc-800 dark:text-slate-100 truncate">
                          {task.title}
                        </span>
                        <span className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-slate-400">
                          <span
                            className="font-semibold"
                            style={{ color: badges.statusColor }}
                          >
                            {badges.statusLabel}
                          </span>
                          <span aria-hidden>·</span>
                          <span style={{ color: badges.priorityColor }}>
                            {badges.priorityLabel}
                          </span>
                          <span aria-hidden>·</span>
                          <span className="tabular-nums">
                            до {formatDetailsDate(task.due_date)}
                          </span>
                        </span>
                      </span>
                      <ChevronRight
                        size={16}
                        className="shrink-0 text-zinc-400 dark:text-slate-400"
                        aria-hidden
                      />
                    </button>
                  </li>
                );
              })}
            </ul>

            <If is={total > DETAILS_PER_PAGE}>
              <div className="flex justify-end">
                <Pagination
                  size="small"
                  current={page}
                  total={total}
                  pageSize={DETAILS_PER_PAGE}
                  showSizeChanger={false}
                  onChange={onPageChange}
                />
              </div>
            </If>
          </div>
        </If>
      </div>
    );
  },
);
