import { memo, useState } from "react";
import type { Dayjs } from "dayjs";
import type { Task } from "@features/tasks";
import { formatCompactTemperature } from "../../lib";
import type { IDayWeatherInfo } from "../../lib/useWeather";
import { DayEvents } from "./DayEvents";
import { SkyVideo } from "./SkyVideo";
import "./sky.css";

interface IProps {
  day: Dayjs;
  tasks: Task[];
  weather: IDayWeatherInfo | null;
  isCurrentMonth: boolean;
  isToday: boolean;
  eventSlots: number;
  onDayClick: (date: Dayjs) => void;
  onEventClick: (task: Task) => void;
}

// Без рамки: фон-картинка рисуется и под ней, и полупрозрачная линия читалась
// как светлый край сверху. Наведение — тонкое внутреннее кольцо.
const CARD_BASE =
  "flex! flex-col! p-2.5! rounded-[1.6rem]! cursor-pointer! transition-shadow! duration-200!";
const CARD_TODAY = "sky-card--today";
const CARD_HOVER = "hover:ring-1! hover:ring-inset! hover:ring-white/70!";

// Число дня — главный текст капсулы, как крупная цифра погодного виджета.
const DAY_NUMBER = "font-semibold! tracking-tight!";

// Дни соседних месяцев только заполняют неделю, поэтому приглушены.
const CARD_OUTSIDE = "opacity-40! hover:opacity-80!";

const TodayBadge = () => (
  <span className="min-w-0! truncate! px-2! py-0.5! rounded-full! bg-[rgb(var(--th-accent-rgb))]! text-xs! font-semibold! text-[var(--th-on-accent)]! [text-shadow:none]!">
    Сегодня
  </span>
);

export const DesignedDayCell = memo(
  ({ day, tasks, weather, isCurrentMonth, isToday, eventSlots, onDayClick, onEventClick }: IProps) => {
    const hasEvents = tasks.length > 0;
    const skyKind = weather?.weatherType ?? "none";
    const [isHovered, setIsHovered] = useState(false);

    return (
      <div
        onClick={() => onDayClick(day)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`sky-card sky-card--${skyKind} ${CARD_BASE} ${isToday ? CARD_TODAY : CARD_HOVER} ${isCurrentMonth || isToday ? "" : CARD_OUTSIDE}`}
      >
        <SkyVideo kind={skyKind} isActive={isToday || isHovered} />
        {hasEvents && <div className="sky-card__scrim" />}
        <div className="relative! z-[2]! flex! flex-col! h-full! min-h-0!">
          {hasEvents ? (
            <>
              <div className="flex! items-center! justify-between! gap-1.5!">
                <span className="flex! items-center! gap-1.5! min-w-0!">
                  <span className={`text-[22px]! leading-none! pl-0.5! ${DAY_NUMBER}`}>{day.date()}</span>
                  {isToday && <TodayBadge />}
                </span>
                {weather && (
                  <span className="text-xs! font-semibold! tabular-nums! shrink-0!">
                    {formatCompactTemperature(weather)}
                  </span>
                )}
              </div>
              <DayEvents day={day} tasks={tasks} slots={eventSlots} onEventClick={onEventClick} />
            </>
          ) : (
            <>
              {weather && (
                <div className="text-xs! font-medium! opacity-90! truncate! pl-0.5! max-w-[70%]!">
                  <span className="font-semibold! tabular-nums!">{formatCompactTemperature(weather)}</span>
                  {" · "}
                  {weather.description}
                </div>
              )}
              <div className="mt-auto! flex! items-end! gap-2! min-w-0!">
                <span className={`text-[32px]! leading-none! ${DAY_NUMBER}`}>{day.date()}</span>
                {isToday && <TodayBadge />}
              </div>
            </>
          )}
        </div>
      </div>
    );
  },
);
