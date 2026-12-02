import { memo, useMemo } from "react";
import type { Dayjs } from "dayjs";
import type { Task } from "@features/tasks";
import { DAY_MAX_LANES } from "../model";
import { TimeGrid } from "./time-grid/TimeGrid";

interface IProps {
  currentDate: Dayjs;
  tasks: Task[];
  onDayClick: (date: Dayjs, selectedHour?: number) => void;
  onEventClick: (task: Task) => void;
}

export const DayView = memo(({ currentDate, tasks, onDayClick, onEventClick }: IProps) => {
  const days = useMemo(() => [currentDate], [currentDate]);

  return (
    <TimeGrid
      days={days}
      tasks={tasks}
      maxLanes={DAY_MAX_LANES}
      onDayClick={onDayClick}
      onEventClick={onEventClick}
    />
  );
});
