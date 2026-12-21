import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Dayjs } from "dayjs";
import type { Task } from "@features/tasks";
import {
  CALENDAR_GRID_BOTTOM_RESERVE_PX,
  DEFAULT_SCROLL_HOUR,
  HOUR_HEIGHT_PX,
  TIME_GRID_TOP_PADDING_PX,
} from "../../model";
import { groupTasksByDate } from "../../lib";
import { getEventRange } from "../../lib/dayLayout";
import { useCalendarWeather } from "../../lib/useCalendarWeather";
import { useNow } from "../../lib/useNow";
import { useViewportFillOffset } from "../../lib/useViewportFillOffset";
import { DayColumn } from "./DayColumn";
import { SkyColumn } from "./SkyColumn";
import { TimeAxis } from "./TimeAxis";
import "./time-grid.css";

interface IProps {
  days: Dayjs[];
  tasks: Task[];
  maxLanes: number;
  onDayClick: (date: Dayjs, selectedHour?: number) => void;
  onHeaderClick?: (date: Dayjs) => void;
  onEventClick: (task: Task) => void;
}

const EMPTY_TASKS: Task[] = [];
const DATE_FORMAT = "YYYY-MM-DD";

const getInitialHour = (days: Dayjs[], tasksByDate: Record<string, Task[]>, now: Dayjs): number => {
  if (days.some((day) => day.isSame(now, "day"))) return Math.max(now.hour() - 1, 0);
  const starts = days.flatMap((day) =>
    (tasksByDate[day.format(DATE_FORMAT)] ?? EMPTY_TASKS).map((task) => getEventRange(task).start),
  );
  return Math.min(DEFAULT_SCROLL_HOUR, ...starts.map((start) => Math.floor(start / 60)));
};

/**
 * Почасовая сетка недели и дня. Небо — неподвижный слой на всю высоту экрана,
 * часы с событиями прокручиваются поверх него.
 */
export const TimeGrid = ({ days, tasks, maxLanes, onDayClick, onHeaderClick, onEventClick }: IProps) => {
  const { ref: gridRef, offset } = useViewportFillOffset<HTMLDivElement>(CALENDAR_GRID_BOTTOM_RESERVE_PX);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const now = useNow();
  const getDayWeather = useCalendarWeather(days);
  const tasksByDate = useMemo(() => groupTasksByDate(tasks), [tasks]);

  const daysKey = days.map((day) => day.format(DATE_FORMAT)).join();
  const hasEvents = days.some((day) => Boolean(tasksByDate[day.format(DATE_FORMAT)]));
  const lastScrollKeyRef = useRef<string | null>(null);

  // Прокрутку ставим при смене дней и первой загрузке событий, но не при каждом их обновлении.
  useLayoutEffect(() => {
    const scrollKey = `${daysKey}:${hasEvents}`;
    if (!scrollRef.current || lastScrollKeyRef.current === scrollKey) return;
    lastScrollKeyRef.current = scrollKey;
    scrollRef.current.scrollTop = getInitialHour(days, tasksByDate, now) * HOUR_HEIGHT_PX;
  }, [days, tasksByDate, now, daysKey, hasEvents]);

  const gridStyle = useMemo(
    () =>
      ({
        "--time-grid-columns": days.length,
        "--time-grid-hour": `${HOUR_HEIGHT_PX}px`,
        "--time-grid-pad": `${TIME_GRID_TOP_PADDING_PX}px`,
        ...(offset === null ? {} : { "--time-grid-offset": `${offset}px` }),
      }) as CSSProperties,
    [days.length, offset],
  );

  return (
    <div ref={gridRef} style={gridStyle} className="time-grid">
      <div className="time-grid__sky">
        {days.map((day) => {
          const dateStr = day.format(DATE_FORMAT);
          return (
            <SkyColumn
              key={dateStr}
              day={day}
              dateStr={dateStr}
              tasks={tasksByDate[dateStr] ?? EMPTY_TASKS}
              weather={getDayWeather(day)}
              isToday={day.isSame(now, "day")}
              isWide={days.length === 1}
              isHovered={hoveredDate === dateStr}
              onHover={setHoveredDate}
              onHeaderClick={onHeaderClick}
              onEventClick={onEventClick}
            />
          );
        })}
      </div>

      <div ref={scrollRef} className="time-grid__scroll" tabIndex={0} role="region" aria-label="Почасовая сетка">
        <TimeAxis />
        <div className="time-grid__columns">
          {days.map((day) => {
            const dateStr = day.format(DATE_FORMAT);
            return (
              <DayColumn
                key={dateStr}
                day={day}
                dateStr={dateStr}
                tasks={tasksByDate[dateStr] ?? EMPTY_TASKS}
                maxLanes={maxLanes}
                now={day.isSame(now, "day") ? now : null}
                onHover={setHoveredDate}
                onDayClick={onDayClick}
                onEventClick={onEventClick}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
