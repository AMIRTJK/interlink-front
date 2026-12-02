import type { Dayjs } from "dayjs";
import type { Task } from "@features/tasks";
import { Tooltip } from "@shared/ui";
import { getEventColorStyle } from "../../model";
import { formatEventTime, formatEventsCount } from "../../lib";
import { EventsPopover } from "../EventsPopover";
import "../event.css";

interface IProps {
  day: Dayjs;
  tasks: Task[];
  /** Сколько строк помещается, включая «ещё N». */
  slots: number;
  onEventClick: (task: Task) => void;
}

const LINE_CLASS =
  "w-full! h-5! shrink-0! flex! items-center! gap-1.5! px-0.5! py-0! rounded-md! text-xs! font-semibold! leading-none! text-left! cursor-pointer!";

/** Строки событий капсулы месяца: без подложек, чтобы анимированный фон оставался видимым. */
export const DayEvents = ({ day, tasks, slots, onEventClick }: IProps) => {
  const visible = tasks.length <= slots ? tasks : tasks.slice(0, slots - 1);
  const hiddenCount = tasks.length - visible.length;

  return (
    <div className="mt-1.5! flex! flex-col! min-h-0!">
      {visible.map((task) => (
        <Tooltip key={task.id} title={`${formatEventTime(task)} ${task.title}`} mouseEnterDelay={0.4}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEventClick(task);
            }}
            style={getEventColorStyle(task.color)}
            className={`cal-event-line ${LINE_CLASS}`}
          >
            <span className="shrink-0! tabular-nums! opacity-90!">{task.time}</span>
            <span className="truncate! leading-normal!">{task.title}</span>
          </button>
        </Tooltip>
      ))}
      {hiddenCount > 0 && (
        <EventsPopover title={day.locale("ru").format("D MMMM, dddd")} tasks={tasks} onEventClick={onEventClick}>
          <button
            type="button"
            className={`${LINE_CLASS} border-0! bg-transparent! text-inherit! underline! underline-offset-2!`}
          >
            {visible.length ? `ещё ${hiddenCount}` : formatEventsCount(tasks.length)}
          </button>
        </EventsPopover>
      )}
    </div>
  );
};
