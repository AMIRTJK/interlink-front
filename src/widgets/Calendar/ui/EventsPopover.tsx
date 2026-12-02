import { useState, type MouseEvent, type ReactElement } from "react";
import { Popover } from "antd";
import type { Task } from "@features/tasks";
import { getEventColorStyle } from "../model";
import { formatEventTime } from "../lib";
import "./event.css";

interface IProps {
  title: string;
  tasks: Task[];
  onEventClick: (task: Task) => void;
  children: ReactElement;
}

// Список рисуется порталом, но события React всплывают к капсуле дня и открыли бы форму создания.
const stopPropagation = (e: MouseEvent) => e.stopPropagation();

/** Список событий по клику — для тех, что не поместились в капсулу или сетку. */
export const EventsPopover = ({ title, tasks, onEventClick, children }: IProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (task: Task) => {
    setIsOpen(false);
    onEventClick(task);
  };

  const content = (
    <div className="flex! flex-col! gap-1.5! w-64! max-w-[70vw]! max-h-72! overflow-y-auto!">
      {tasks.map((task) => (
        <button
          key={task.id}
          type="button"
          onClick={() => handleSelect(task)}
          style={getEventColorStyle(task.color)}
          className="cal-event shrink-0! w-full! px-2.5! py-1.5! rounded-lg! border-y-0! border-r-0! text-left! cursor-pointer!"
        >
          <span className="block! text-sm! font-semibold! leading-tight! break-words!">{task.title}</span>
          <span className="block! mt-0.5! text-xs! font-medium! opacity-80! tabular-nums!">
            {formatEventTime(task)}
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="contents!" onClick={stopPropagation}>
      <Popover open={isOpen} onOpenChange={setIsOpen} trigger="click" title={title} content={content}>
        {children}
      </Popover>
    </div>
  );
};
