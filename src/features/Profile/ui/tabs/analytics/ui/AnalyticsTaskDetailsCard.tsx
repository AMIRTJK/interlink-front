import { memo, useCallback } from "react";
import { If } from "@shared/ui";
import { useAnalyticsTaskDetailsQuery } from "../api/useAnalyticsTaskDetailsQuery";
import { formatDetailsDate, getTaskBadges } from "../detailsLib";
import { DetailsStates } from "./DetailsStates";

interface IProps {
  taskId: number;
}

/*
 * Компактная карточка задачи внутри модуля аналитики: готовую TaskDetailsModal
 * из @widgets/PersonalTasksRegistry переиспользовать нельзя — импорт
 * features → widgets запрещён правилами слоёв, а маршрута на одну задачу
 * в AppRoutes нет.
 */
export const AnalyticsTaskDetailsCard = memo(({ taskId }: IProps) => {
  const { task, isLoading, isError, refetch } = useAnalyticsTaskDetailsQuery(taskId);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const badges = task ? getTaskBadges(task) : null;

  return (
    <div className="flex flex-col gap-3">
      <DetailsStates
        isLoading={isLoading}
        isError={isError}
        isEmpty={!task}
        emptyTitle="Задача не найдена"
        emptyDescription="Возможно, её удалили или изменили доступ."
        onRetry={handleRetry}
      />

      <If is={!isLoading && !isError && !!task && !!badges}>
        <div className="ui-glass-soft flex flex-col gap-3 p-4 rounded-2xl bg-white dark:bg-th-base/60 border border-zinc-200 dark:border-th-high/45">
          <h4 className="m-0 text-base font-bold text-zinc-800 dark:text-slate-100">
            {task?.title}
          </h4>

          <div className="flex flex-wrap gap-2">
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                color: badges?.statusColor,
                backgroundColor: `${badges?.statusColor}1f`,
              }}
            >
              {badges?.statusLabel}
            </span>
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                color: badges?.priorityColor,
                backgroundColor: `${badges?.priorityColor}1f`,
              }}
            >
              Приоритет: {badges?.priorityLabel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 dark:bg-th-high/60 text-zinc-600 dark:text-slate-300 tabular-nums">
              Срок: {formatDetailsDate(task?.due_date)}
            </span>
          </div>

          <If is={typeof task?.progress === "number"}>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-slate-400">
                <span>Прогресс</span>
                <span className="font-bold text-zinc-700 dark:text-slate-200 tabular-nums">
                  {task?.progress ?? 0}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-th-high/60 overflow-hidden">
                <div
                  className="h-full rounded-full bg-th-accent-600"
                  style={{
                    width: `${Math.min(100, Math.max(0, task?.progress ?? 0))}%`,
                  }}
                />
              </div>
            </div>
          </If>

          <If is={!!task?.description}>
            <p className="m-0 text-xs leading-relaxed text-zinc-600 dark:text-slate-300 whitespace-pre-line">
              {task?.description}
            </p>
          </If>

          <If is={!!task?.tags?.length}>
            <div className="flex flex-wrap gap-1.5">
              {(task?.tags ?? []).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-100 dark:bg-th-high/60 text-zinc-600 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </If>
        </div>
      </If>
    </div>
  );
});
