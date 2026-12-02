import { memo, type MouseEvent } from "react";
import type { Task } from "@features/tasks";
import { Tooltip } from "@shared/ui";
import { getEventColorStyle } from "../../model";
import { formatEventTime } from "../../lib";
import "../event.css";

interface IProps {
  task: Task;
  height: number;
  /** Режим «День»: хватает места на описание. */
  isWide: boolean;
  onEventClick: (task: Task) => void;
}

// Ниже этой высоты вторая строка уже срезается: время пишем перед названием.
const TWO_LINES_MIN_HEIGHT_PX = 42;

export const EventBlock = memo(({ task, height, isWide, onEventClick }: IProps) => {
  const isCompact = height < TWO_LINES_MIN_HEIGHT_PX;

  const handleClick = (e: MouseEvent) => {
    e.stopPropagation();
    onEventClick(task);
  };

  return (
    <Tooltip title={`${formatEventTime(task)} ${task.title}`} mouseEnterDelay={0.4}>
      <button
        type="button"
        onClick={handleClick}
        style={getEventColorStyle(task.color)}
        className="cal-event w-full! h-full! flex! flex-col! justify-start! rounded-lg! border-y-0! border-r-0! px-2! py-1! text-left! overflow-hidden! cursor-pointer!"
      >
        <span className="w-full! truncate! text-xs! leading-tight! font-semibold!">
          {isCompact && <span className="mr-1! font-medium! opacity-80! tabular-nums!">{task.time}</span>}
          {task.title}
        </span>
        {!isCompact && (
          <span className="w-full! mt-0.5! truncate! text-xs! leading-tight! font-medium! opacity-80! tabular-nums!">
            {formatEventTime(task)}
            {isWide && task.description ? ` • ${task.description}` : ""}
          </span>
        )}
      </button>
    </Tooltip>
  );
});
