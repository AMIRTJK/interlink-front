import { memo, useMemo, type CSSProperties, type MouseEvent } from "react";
import type { Dayjs } from "dayjs";
import type { Task } from "@features/tasks";
import { Tooltip } from "@shared/ui";
import { HOUR_HEIGHT_PX } from "../../model";
import { layoutDay, type ILayoutItem } from "../../lib/dayLayout";
import { EventsPopover } from "../EventsPopover";
import { EventBlock } from "./EventBlock";

interface IProps {
  day: Dayjs;
  dateStr: string;
  tasks: Task[];
  maxLanes: number;
  /** Текущее время, если это сегодняшняя колонка. */
  now: Dayjs | null;
  onHover: (dateStr: string | null) => void;
  onDayClick: (date: Dayjs, selectedHour?: number) => void;
  onEventClick: (task: Task) => void;
}

const MIN_EVENT_DURATION_MIN = 30;
const LAST_HOUR = 23;

const toPx = (minutes: number) => (minutes / 60) * HOUR_HEIGHT_PX;

const getItemStyle = ({ start, end, lane, lanes }: ILayoutItem<Task>): CSSProperties => ({
  top: toPx(start),
  height: toPx(end - start),
  left: `${(lane / lanes) * 100}%`,
  width: `${100 / lanes}%`,
});

export const DayColumn = memo(
  ({ day, dateStr, tasks, maxLanes, now, onHover, onDayClick, onEventClick }: IProps) => {
    const items = useMemo(
      () => layoutDay(tasks, { maxLanes, minDuration: MIN_EVENT_DURATION_MIN }),
      [tasks, maxLanes],
    );

    const handleClick = (e: MouseEvent<HTMLDivElement>) => {
      const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
      onDayClick(day, Math.min(Math.max(Math.floor(y / HOUR_HEIGHT_PX), 0), LAST_HOUR));
    };

    return (
      <div
        className="time-grid__column"
        onClick={handleClick}
        onMouseEnter={() => onHover(dateStr)}
        onMouseLeave={() => onHover(null)}
      >
        {items.map((item) => (
          <div
            key={`${item.kind}-${item.events[0].id}`}
            className="absolute! z-10! p-[1.5px]!"
            style={getItemStyle(item)}
          >
            {item.kind === "event" ? (
              <EventBlock
                task={item.events[0]}
                height={toPx(item.end - item.start)}
                isWide={maxLanes > 2}
                onEventClick={onEventClick}
              />
            ) : (
              <EventsPopover
                title={day.locale("ru").format("D MMMM, dddd")}
                tasks={item.events}
                onEventClick={onEventClick}
              >
                <button
                  type="button"
                  aria-label={`Показать ещё событий: ${item.events.length}`}
                  className="w-full! h-full! p-0! rounded-lg! border! border-zinc-200! dark:border-th-high/50! bg-white/80! dark:bg-th-base/80! text-slate-800! dark:text-slate-100! text-xs! font-bold! cursor-pointer!"
                >
                  +{item.events.length}
                </button>
              </EventsPopover>
            )}
          </div>
        ))}

        {now && (
          <div
            className="absolute! left-0! right-0! z-20! pointer-events-none!"
            style={{ top: toPx(now.hour() * 60 + now.minute()) }}
          >
            <div className="relative! flex! items-center! -translate-y-1/2!">
              <Tooltip title={`Текущее время: ${now.format("HH:mm")}`}>
                <span className="w-2.5! h-2.5! -ml-1! shrink-0! rounded-full! bg-teal-500! ring-2! ring-white! pointer-events-auto!" />
              </Tooltip>
              <span className="flex-1! h-[2px]! rounded-full! bg-teal-500!" />
            </div>
          </div>
        )}
      </div>
    );
  },
);
