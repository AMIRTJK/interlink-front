import { memo } from "react";
import type { Dayjs } from "dayjs";
import type { Task } from "@features/tasks";
import { WEEK_MAX_LANES } from "../model";
import { TimeGrid } from "./time-grid/TimeGrid";

interface IProps {
  daysToShow: Dayjs[];
  tasks: Task[];
  onDayClick: (date: Dayjs, selectedHour?: number) => void;
  onHeaderClick: (date: Dayjs) => void;
  onEventClick: (task: Task) => void;
}

export const WeekView = memo(({ daysToShow, tasks, onDayClick, onHeaderClick, onEventClick }: IProps) => (
  <TimeGrid
    days={daysToShow}
    tasks={tasks}
    maxLanes={WEEK_MAX_LANES}
    onDayClick={onDayClick}
    onHeaderClick={onHeaderClick}
    onEventClick={onEventClick}
  />
));
