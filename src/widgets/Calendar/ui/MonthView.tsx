import { useMemo, memo, type CSSProperties } from "react";
import dayjs, { Dayjs } from "dayjs";
import type { Task } from "@features/tasks";
import { CALENDAR_GRID_BOTTOM_RESERVE_PX, DAYS_IN_WEEK } from "../model";
import { getMonthGridDays, groupTasksByDate } from "../lib";
import { useCalendarWeather } from "../lib/useCalendarWeather";
import { useMonthEventSlots } from "../lib/useMonthEventSlots";
import { useViewportFillOffset } from "../lib/useViewportFillOffset";
import { DesignedDayCell } from "./capsule-designs/DesignedDayCell";
import { MonthWeekdays } from "./MonthWeekdays";

interface IMonthViewProps {
  daysToShow: Dayjs[];
  tasks: Task[];
  currentDate: Dayjs;
  onDeleteEvent: (id: string) => void;
  onDayClick: (date: Dayjs) => void;
  onEventClick: (task: Task) => void;
}

const EMPTY_TASKS: Task[] = [];

export const MonthView = memo(({
  daysToShow,
  tasks,
  currentDate,
  onDayClick,
  onEventClick,
}: IMonthViewProps) => {
  const { ref: gridRef, offset: gridOffset } = useViewportFillOffset<HTMLDivElement>(
    CALENDAR_GRID_BOTTOM_RESERVE_PX,
  );

  const monthDays = useMemo(() => getMonthGridDays(daysToShow, currentDate), [daysToShow, currentDate]);
  const rowCount = monthDays.length / DAYS_IN_WEEK;
  const getDayWeather = useCalendarWeather(monthDays);

  const gridStyle = useMemo(
    () =>
      ({
        "--month-rows": rowCount,
        ...(gridOffset === null ? {} : { "--month-grid-offset": `${gridOffset}px` }),
      }) as CSSProperties,
    [gridOffset, rowCount],
  );

  const eventSlots = useMonthEventSlots(gridRef, rowCount);
  const tasksMap = useMemo(() => groupTasksByDate(tasks), [tasks]);

  return (
    <div className="w-full! flex! flex-col! gap-3!">
      <MonthWeekdays days={monthDays} />
      <div
        ref={gridRef}
        style={gridStyle}
        className="grid! grid-cols-7! gap-3.5! auto-rows-[108px] lg:grid-rows-[repeat(var(--month-rows),minmax(0,1fr))] lg:h-[calc(100dvh-var(--month-grid-offset,0px))] lg:min-h-[calc(var(--month-rows)*96px)]"
      >
        {monthDays.map((day) => {
          const dateStr = day.format("YYYY-MM-DD");
          return (
            <DesignedDayCell
              key={dateStr}
              day={day}
              tasks={tasksMap[dateStr] ?? EMPTY_TASKS}
              weather={getDayWeather(day)}
              isCurrentMonth={day.isSame(currentDate, "month")}
              isToday={day.isSame(dayjs(), "day")}
              eventSlots={eventSlots}
              onDayClick={onDayClick}
              onEventClick={onEventClick}
            />
          );
        })}
      </div>
    </div>
  );
});
