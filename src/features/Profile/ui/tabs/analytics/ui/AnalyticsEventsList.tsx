import { memo, useCallback } from "react";
import { Pagination } from "antd";
import { CalendarDays, ChevronRight } from "lucide-react";
import { If } from "@shared/ui";
import { useAnalyticsEventsQuery } from "../api/useAnalyticsEventsQuery";
import { DETAILS_PER_PAGE, IEventDetailsTarget } from "../detailsModel";
import { formatEventRange } from "../detailsLib";
import { DetailsStates } from "./DetailsStates";

interface IProps {
  target: IEventDetailsTarget;
  page: number;
  onPageChange: (page: number) => void;
  onOpenEvent: (eventId: number) => void;
}

export const AnalyticsEventsList = memo(
  ({ target, page, onPageChange, onOpenEvent }: IProps) => {
    const { items, total, isLoading, isError, refetch } = useAnalyticsEventsQuery({
      month: target.month,
      year: target.year,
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
          emptyTitle="В этом месяце событий нет"
          emptyDescription="Выберите другой месяц на графике событий."
          onRetry={handleRetry}
        />

        <If is={!isLoading && !isError && hasItems}>
          <div className="flex flex-col gap-3">
            <ul className="list-none m-0 p-0 flex flex-col gap-2 max-h-[52vh] overflow-y-auto pr-1">
              {items.map((event) => (
                <li key={event.id}>
                  <button
                    type="button"
                    onClick={() => onOpenEvent(event.id)}
                    className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-white dark:bg-th-base/60 border border-zinc-200 dark:border-th-high/45 hover:bg-zinc-50 dark:hover:bg-th-high/40 hover:border-th-accent-500/50 transition-colors duration-150 cursor-pointer"
                  >
                    <CalendarDays
                      size={16}
                      className="shrink-0 text-th-accent-600 dark:text-th-accent-400"
                      aria-hidden
                    />
                    <span className="flex flex-col min-w-0 flex-1 gap-1">
                      <span className="text-sm font-semibold text-zinc-800 dark:text-slate-100 truncate">
                        {event.title}
                      </span>
                      <span className="text-[11px] text-zinc-500 dark:text-slate-400 tabular-nums">
                        {formatEventRange(event)}
                      </span>
                    </span>
                    <ChevronRight
                      size={16}
                      className="shrink-0 text-zinc-400 dark:text-slate-400"
                      aria-hidden
                    />
                  </button>
                </li>
              ))}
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
