import dayjs from "dayjs";
import type { Task } from "@features/tasks";

export const UPCOMING_SIDEBAR_LIMIT = 2;

export interface IUpcomingGroup {
  date: string;
  dateLabel: string;
  items: Task[];
}

/** Будущие события (с сегодняшнего дня) по порядку даты и времени. */
export const getUpcomingTasks = (tasks: Task[], todayStr: string): Task[] =>
  (tasks || [])
    .filter((t) => t.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));

/** Группы «день → события» для списка предстоящих. */
export const groupUpcomingByDate = (tasks: Task[]): IUpcomingGroup[] => {
  const groups: IUpcomingGroup[] = [];
  tasks.forEach((t) => {
    const last = groups[groups.length - 1];
    if (last && last.date === t.date) {
      last.items.push(t);
      return;
    }
    groups.push({
      date: t.date,
      dateLabel: dayjs(t.date).locale("ru").format("dddd, D MMMM").toUpperCase(),
      items: [t],
    });
  });
  return groups;
};
