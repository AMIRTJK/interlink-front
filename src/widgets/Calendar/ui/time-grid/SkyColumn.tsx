import { memo } from "react";
import type { Dayjs } from "dayjs";
import type { Task } from "@features/tasks";
import {
  formatCompactTemperature,
  formatDegrees,
  formatEventsCount,
  getWeekdayLabel,
  isWeekendDay,
} from "../../lib";
import type { IDayWeatherInfo } from "../../lib/useWeather";
import { EventsPopover } from "../EventsPopover";
import { SkyVideo } from "../capsule-designs/SkyVideo";
import "../capsule-designs/sky.css";

interface IProps {
  day: Dayjs;
  dateStr: string;
  tasks: Task[];
  weather: IDayWeatherInfo | null;
  isToday: boolean;
  /** Режим «День»: капсула одна и широкая, подробности погоды помещаются. */
  isWide: boolean;
  isHovered: boolean;
  onHover: (dateStr: string | null) => void;
  onHeaderClick?: (date: Dayjs) => void;
  onEventClick: (task: Task) => void;
}

const getWeatherDetails = (weather: IDayWeatherInfo, isWide: boolean): string => {
  const description = weather.isEstimate ? `Как год назад: ${weather.description.toLowerCase()}` : weather.description;
  if (!isWide || weather.max === undefined || weather.min === undefined) return description;
  return `${description} · Макс. ${formatDegrees(weather.max)} · Мин. ${formatDegrees(weather.min)}`;
};

/** Капсула неба на всю высоту сетки с шапкой дня — та же карточка, что в «Месяце». */
export const SkyColumn = memo(
  ({ day, dateStr, tasks, weather, isToday, isWide, isHovered, onHover, onHeaderClick, onEventClick }: IProps) => {
    const skyKind = weather?.weatherType ?? "none";
    const weekdayTone = isWeekendDay(day) ? "text-[var(--cap-weekend,#fcd34d)]!" : "opacity-80!";

    return (
      <div
        onMouseEnter={() => onHover(dateStr)}
        onMouseLeave={() => onHover(null)}
        className={`sky-card sky-card--${skyKind} rounded-[1.6rem]! transition-shadow! duration-200! ${
          isToday ? "ring-2! ring-[rgb(var(--th-accent-rgb))]!" : ""
        }`}
      >
        <SkyVideo kind={skyKind} isActive={isToday || isWide || isHovered} />
        <div
          onClick={onHeaderClick ? () => onHeaderClick(day) : undefined}
          className={`relative! z-[2]! flex! flex-col! gap-0.5! p-3! min-w-0! ${onHeaderClick ? "cursor-pointer!" : ""}`}
        >
          <div className="flex! items-baseline! justify-between! gap-1.5! min-w-0!">
            <span className="flex! items-baseline! gap-1.5!">
              <span className="text-[26px]! leading-none! font-semibold! tracking-tight!">{day.date()}</span>
              <span className={`text-xs! font-semibold! uppercase! tracking-wide! ${weekdayTone}`}>
                {getWeekdayLabel(day)}
              </span>
            </span>
            {weather && (
              <span className="text-xs! font-semibold! tabular-nums! shrink-0!">
                {formatCompactTemperature(weather)}
              </span>
            )}
          </div>
          {weather && (
            <span className="text-xs! font-medium! opacity-90! truncate!">{getWeatherDetails(weather, isWide)}</span>
          )}
          {tasks.length > 0 && (
            <EventsPopover
              title={day.locale("ru").format("D MMMM, dddd")}
              tasks={tasks}
              onEventClick={onEventClick}
            >
              <button
                type="button"
                className="self-start! max-w-full! p-0! border-0! bg-transparent! text-xs! font-semibold! underline! underline-offset-2! truncate! cursor-pointer! text-inherit!"
              >
                {formatEventsCount(tasks.length)}
              </button>
            </EventsPopover>
          )}
        </div>
      </div>
    );
  },
);
