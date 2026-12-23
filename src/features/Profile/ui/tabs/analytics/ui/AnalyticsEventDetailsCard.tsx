import { memo, useCallback } from "react";
import { If } from "@shared/ui";
import { useAnalyticsEventDetailsQuery } from "../api/useAnalyticsEventDetailsQuery";
import { formatEventRange } from "../detailsLib";
import { DetailsStates } from "./DetailsStates";

interface IProps {
  eventId: number;
}

/*
 * Компактная карточка события: EventDetailsModal живёт в @widgets/Calendar,
 * а импорт features → widgets запрещён правилами слоёв, поэтому детали
 * показываем своими силами.
 */
export const AnalyticsEventDetailsCard = memo(({ eventId }: IProps) => {
  const { event, isLoading, isError, refetch } =
    useAnalyticsEventDetailsQuery(eventId);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const participants = event?.participants ?? [];

  return (
    <div className="flex flex-col gap-3">
      <DetailsStates
        isLoading={isLoading}
        isError={isError}
        isEmpty={!event}
        emptyTitle="Событие не найдено"
        emptyDescription="Возможно, его удалили или изменили доступ."
        onRetry={handleRetry}
      />

      <If is={!isLoading && !isError && !!event}>
        <div className="ui-glass-soft flex flex-col gap-3 p-4 rounded-2xl bg-white dark:bg-th-base/60 border border-zinc-200 dark:border-th-high/45">
          <h4 className="m-0 text-base font-bold text-zinc-800 dark:text-slate-100">
            {event?.title}
          </h4>

          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 dark:bg-th-high/60 text-zinc-600 dark:text-slate-300 tabular-nums self-start">
            {event ? formatEventRange(event) : ""}
          </span>

          <If is={!!event?.description}>
            <p className="m-0 text-xs leading-relaxed text-zinc-600 dark:text-slate-300 whitespace-pre-line">
              {event?.description}
            </p>
          </If>

          <If is={participants.length > 0}>
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-semibold text-zinc-500 dark:text-slate-400">
                Участники
              </span>
              <div className="flex flex-wrap gap-1.5">
                {participants.map((person) => (
                  <span
                    key={person.id}
                    className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-100 dark:bg-th-high/60 text-zinc-600 dark:text-slate-300"
                  >
                    {person.full_name || "Без имени"}
                  </span>
                ))}
              </div>
            </div>
          </If>
        </div>
      </If>
    </div>
  );
});
