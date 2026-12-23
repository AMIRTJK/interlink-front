import { useMemo, useState, memo } from "react";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/ru";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import type { Task } from "@entities/task";
import { cn, useCabinetBorders } from "@shared/lib";
import { If } from "@shared/ui";
import { UpcomingEventsList } from "./upcoming/UpcomingEventsList";
import { UpcomingEventsModal } from "./upcoming/UpcomingEventsModal";
import {
  UPCOMING_SIDEBAR_LIMIT,
  getUpcomingTasks,
  groupUpcomingByDate,
} from "./upcoming/upcomingEvents";
import "./event.css";

dayjs.locale("ru");

interface ICalendarSidebarProps {
  currentDate: Dayjs;
  onDateChange: (date: Dayjs) => void;
  tasks: Task[];
  onCreateEvent: () => void;
  onEventClick: (task: Task) => void;
}

const WEEKDAY_INITIALS = [
  { id: "mon", label: "П", isWeekend: false },
  { id: "tue", label: "В", isWeekend: false },
  { id: "wed", label: "С", isWeekend: false },
  { id: "thu", label: "Ч", isWeekend: false },
  { id: "fri", label: "П", isWeekend: false },
  { id: "sat", label: "С", isWeekend: true },
  { id: "sun", label: "В", isWeekend: true },
];

const BORDER = "border! border-zinc-200! dark:border-th-high/50!";

const MINI_MONTH = {
  bordered: `bg-white/85! dark:bg-th-base/85! backdrop-blur-xl! ui-glass ui-glass--forced ${BORDER}`,
  borderless: "bg-white/40 dark:bg-th-raised/40 ui-glass",
};

const NOTE_SURFACE = {
  bordered: `bg-slate-50! dark:bg-th-base/40! ${BORDER}`,
  borderless: "bg-slate-200/50! dark:bg-th-raised/70! ui-glass-tint border-0!",
};

export const CalendarSidebar = memo(({
  currentDate,
  onDateChange,
  tasks,
  onCreateEvent,
  onEventClick,
}: ICalendarSidebarProps) => {
  const { hasBorders } = useCabinetBorders();
  const surface = hasBorders ? "bordered" : "borderless";

  const startOfMonth = currentDate.startOf("month");
  const gridStart = startOfMonth.startOf("isoWeek");

  const miniDays = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => gridStart.add(i, "day"));
  }, [gridStart]);

  const [isUpcomingModalOpen, setIsUpcomingModalOpen] = useState(false);

  const upcomingTasks = useMemo(
    () => getUpcomingTasks(tasks, dayjs().format("YYYY-MM-DD")),
    [tasks],
  );
  const sidebarGroups = useMemo(
    () => groupUpcomingByDate(upcomingTasks.slice(0, UPCOMING_SIDEBAR_LIMIT)),
    [upcomingTasks],
  );
  const allGroups = useMemo(() => groupUpcomingByDate(upcomingTasks), [upcomingTasks]);
  const hiddenCount = upcomingTasks.length - UPCOMING_SIDEBAR_LIMIT;

  return (
    <aside className="w-full! lg:w-[270px]! flex-shrink-0! flex! flex-col! gap-4! p-0.5!">
      {/* Create Event Button */}
      <button
        type="button"
        onClick={onCreateEvent}
        className="w-full! py-3! px-4.5! rounded-2xl! bg-[rgb(var(--th-accent-rgb))]! hover:brightness-90! text-[var(--th-on-accent)]! font-semibold! text-sm! flex! items-center! justify-center! gap-2! active:scale-[0.98]! transition-all! cursor-pointer! border-0!"
      >
        <Plus size={16} strokeWidth={3} />
        <span>Создать событие</span>
      </button>

      {/* Mini Month Picker Widget */}
      <div className={cn("rounded-2xl! p-3.5!", MINI_MONTH[surface])}>
        {/* Month Navigation Header */}
        <div className="flex! items-center! justify-between! mb-2.5! px-0.5!">
          <button
            type="button"
            aria-label="Предыдущий месяц"
            onClick={() => onDateChange(currentDate.subtract(1, "month"))}
            className="w-6! h-6! flex! items-center! justify-center! rounded-full! hover:bg-slate-100! dark:hover:bg-th-raised! text-slate-500! dark:text-slate-400! transition-colors! border-0! cursor-pointer!"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="font-semibold! text-sm! text-slate-800! dark:text-slate-100! capitalize!">
            {currentDate.locale("ru").format("MMMM YYYY")}
          </span>
          <button
            type="button"
            aria-label="Следующий месяц"
            onClick={() => onDateChange(currentDate.add(1, "month"))}
            className="w-6! h-6! flex! items-center! justify-center! rounded-full! hover:bg-slate-100! dark:hover:bg-th-raised! text-slate-500! dark:text-slate-400! transition-colors! border-0! cursor-pointer!"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Days Header */}
        <div className="grid! grid-cols-7! text-center! mb-2!">
          {WEEKDAY_INITIALS.map((item) => (
            <span
              key={item.id}
              className={`text-xs! font-semibold! ${
                item.isWeekend ? "text-[#f97316]!" : "text-slate-400! dark:text-slate-500!"
              }`}
            >
              {item.label}
            </span>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid! grid-cols-7! gap-y-1! text-center!">
          {miniDays.map((day) => {
            const isCurrentMonth = day.month() === currentDate.month();
            const isSelected = day.isSame(currentDate, "day");
            const isToday = day.isSame(dayjs(), "day");

            return (
              <button
                key={day.format("YYYY-MM-DD")}
                type="button"
                onClick={() => onDateChange(day)}
                className={`w-7! h-7! mx-auto! flex! items-center! justify-center! rounded-full! text-xs! font-medium! transition-all! cursor-pointer! border-0! ${
                  isSelected
                    ? "bg-[rgb(var(--th-accent-rgb))]! text-[var(--th-on-accent)]! font-semibold!"
                    : isToday
                    ? `${hasBorders ? "ring-1! ring-inset! ring-[rgb(var(--th-accent-rgb))]!" : ""} bg-[rgb(var(--th-accent-rgb)/0.14)]! text-[rgb(var(--th-accent-rgb))]! font-bold! hover:bg-[rgb(var(--th-accent-rgb)/0.24)]!`
                    : isCurrentMonth
                    ? "text-slate-700! dark:text-slate-200! hover:bg-slate-100! dark:hover:bg-th-raised!"
                    : "text-slate-300! dark:text-slate-600!"
                }`}
              >
                {day.date()}
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="flex! flex-col! gap-3!">
        <h4 className="text-xs! font-semibold! tracking-wider! text-slate-400! uppercase! px-1! m-0!">
          ПРЕДСТОЯЩИЕ СОБЫТИЯ
        </h4>

        {sidebarGroups.length > 0 ? (
          <>
            <UpcomingEventsList groups={sidebarGroups} onEventClick={onEventClick} />
            <If is={hiddenCount > 0}>
              <button
                type="button"
                onClick={() => setIsUpcomingModalOpen(true)}
                className={cn(
                  "w-full! py-2.5! rounded-2xl! text-sm! font-semibold! text-th-accent-600! dark:text-th-accent-400! transition-colors! cursor-pointer!",
                  NOTE_SURFACE[surface],
                  hasBorders
                    ? "hover:bg-slate-100! dark:hover:bg-th-raised!"
                    : "hover:bg-slate-200! dark:hover:bg-th-high!",
                )}
              >
                Показать все ({upcomingTasks.length})
              </button>
            </If>
            <UpcomingEventsModal
              open={isUpcomingModalOpen}
              onClose={() => setIsUpcomingModalOpen(false)}
              groups={allGroups}
              total={upcomingTasks.length}
              onEventClick={onEventClick}
            />
          </>
        ) : (
          <div
            className={cn(
              "p-4! rounded-2xl! text-center! text-sm! font-medium!",
              NOTE_SURFACE[surface],
              hasBorders ? "ui-glass ui-glass--forced text-slate-400!" : "text-slate-500! dark:text-slate-400!",
            )}
          >
            Нет запланированных событий
          </div>
        )}
      </div>
    </aside>
  );
});
