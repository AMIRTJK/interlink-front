import type { Task } from "@entities/task";
import { cn, useCabinetBorders } from "@shared/lib";
import { getEventColorStyle } from "../../model";
import { formatEventTime } from "../../lib";
import type { IUpcomingGroup } from "./upcomingEvents";

const CARD_BASE =
  "p-3! rounded-2xl! cursor-pointer! flex! flex-col! gap-1! text-slate-800! dark:text-slate-100!";

// С рамками цвет события показывает только точка; без них карточку выделяет
// заливка цветом события (`cal-upcoming` в event.css).
const CARD_BORDERED =
  "bg-white/85! dark:bg-th-base/85! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! hover:border-zinc-300! dark:hover:border-th-higher! transition-colors!";

interface IProps {
  groups: IUpcomingGroup[];
  onEventClick: (task: Task) => void;
}

export const UpcomingEventsList = ({ groups, onEventClick }: IProps) => {
  const { hasBorders } = useCabinetBorders();

  return (
    <>
      {groups.map((group) => (
        <div key={group.date} className="flex! flex-col! gap-2!">
          <span className="text-xs! font-medium! tracking-wide! text-slate-400! uppercase! px-1!">
            {group.dateLabel}
          </span>

          {group.items.map((item) => (
            <div
              key={item.id}
              onClick={() => onEventClick(item)}
              style={getEventColorStyle(item.color)}
              className={cn(CARD_BASE, hasBorders ? CARD_BORDERED : "cal-upcoming")}
            >
              <div className="flex! items-center! gap-2!">
                <span className="cal-event__dot" />
                <span className="font-semibold! text-sm! truncate!">{item.title}</span>
              </div>
              {item.time && (
                <span className="text-xs! font-medium! opacity-80! pl-4!">
                  {formatEventTime(item)}
                  {item.description ? ` • ${item.description}` : ""}
                </span>
              )}
            </div>
          ))}
        </div>
      ))}
    </>
  );
};
