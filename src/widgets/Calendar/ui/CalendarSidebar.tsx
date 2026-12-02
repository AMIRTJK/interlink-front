import { useMemo, memo } from "react";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/ru";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import type { Task } from "@features/tasks";
import { EVENT_COLOR_STYLES } from "../model";

dayjs.locale("ru");

interface ICalendarSidebarProps {
  currentDate: Dayjs;
  onDateChange: (date: Dayjs) => void;
  tasks: Task[];
  onCreateEvent: () => void;
  onEventClick: (task: Task) => void;
}

const WEEKDAY_INITIALS = [
  { label: "П", isWeekend: false },
  { label: "В", isWeekend: false },
  { label: "С", isWeekend: false },
  { label: "Ч", isWeekend: false },
  { label: "П", isWeekend: false },
  { label: "С", isWeekend: true },
  { label: "В", isWeekend: true },
];

export const CalendarSidebar = memo(({
  currentDate,
  onDateChange,
  tasks,
  onCreateEvent,
  onEventClick,
}: ICalendarSidebarProps) => {
  const startOfMonth = currentDate.startOf("month");
  const gridStart = startOfMonth.startOf("isoWeek");

  const miniDays = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => gridStart.add(i, "day"));
  }, [gridStart]);

  // Group real server tasks by date for the upcoming section
  const upcomingGroups = useMemo(() => {
    const todayStr = dayjs().format("YYYY-MM-DD");
    const futureTasks = (tasks || [])
      .filter((t) => t.date >= todayStr)
      .sort((a, b) => {
        const dDiff = a.date.localeCompare(b.date);
        if (dDiff !== 0) return dDiff;
        return (a.time || "").localeCompare(b.time || "");
      });

    const groups: { dateLabel: string; items: Task[] }[] = [];
    const map: Record<string, Task[]> = {};

    futureTasks.forEach((t) => {
      if (!map[t.date]) {
        map[t.date] = [];
        const label = dayjs(t.date).locale("ru").format("dddd, D MMMM").toUpperCase();
        groups.push({ dateLabel: label, items: map[t.date] });
      }
      map[t.date].push(t);
    });

    return groups.slice(0, 4);
  }, [tasks]);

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
      <div className="bg-white/85! dark:bg-th-base/85! backdrop-blur-xl! rounded-2xl! p-3.5! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50!">
        {/* Month Navigation Header */}
        <div className="flex! items-center! justify-between! mb-2.5! px-0.5!">
          <button
            type="button"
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
            onClick={() => onDateChange(currentDate.add(1, "month"))}
            className="w-6! h-6! flex! items-center! justify-center! rounded-full! hover:bg-slate-100! dark:hover:bg-th-raised! text-slate-500! dark:text-slate-400! transition-colors! border-0! cursor-pointer!"
          >
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Days Header */}
        <div className="grid! grid-cols-7! text-center! mb-2!">
          {WEEKDAY_INITIALS.map((item, idx) => (
            <span
              key={idx}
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
                    ? "ring-1! ring-inset! ring-[rgb(var(--th-accent-rgb))]! bg-[rgb(var(--th-accent-rgb)/0.14)]! text-[rgb(var(--th-accent-rgb))]! font-bold! hover:bg-[rgb(var(--th-accent-rgb)/0.24)]!"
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

        {upcomingGroups.length > 0 ? (
          upcomingGroups.map((group) => (
            <div key={group.dateLabel} className="flex! flex-col! gap-2!">
              <span className="text-xs! font-medium! tracking-wide! text-slate-400! uppercase! px-1!">
                {group.dateLabel}
              </span>

              {group.items.map((item) => {
                const colorKey = (item.color || "purple") as keyof typeof EVENT_COLOR_STYLES;
                const colorStyle = EVENT_COLOR_STYLES[colorKey] || EVENT_COLOR_STYLES.purple;
                return (
                  <div
                    key={item.id}
                    onClick={() => onEventClick(item)}
                    className={`p-3! rounded-2xl! ${colorStyle.sidebarCard} border! backdrop-blur-md! transition-all! cursor-pointer! flex! flex-col! gap-1!`}
                  >
                    <div className="flex! items-center! gap-2!">
                      <span className={`w-2! h-2! rounded-full! ${colorStyle.dot} flex-shrink-0!`} />
                      <span className="font-semibold! text-sm! truncate!">
                        {item.title}
                      </span>
                    </div>
                    {item.time && (
                      <span className="text-xs! font-medium! opacity-80! pl-4!">
                        {item.time} {item.endTime ? `– ${item.endTime}` : ""}
                        {item.description ? ` • ${item.description}` : ""}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        ) : (
          <div className="p-4! rounded-2xl! bg-slate-50! dark:bg-th-base/40! border! border-zinc-200! dark:border-th-high/50! text-center! text-sm! font-medium! text-slate-400!">
            Нет запланированных событий
          </div>
        )}
      </div>
    </aside>
  );
});
