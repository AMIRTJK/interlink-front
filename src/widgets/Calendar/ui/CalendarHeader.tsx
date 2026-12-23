import { memo } from "react";
import { Dayjs } from "dayjs";
import "dayjs/locale/ru";
import { cn, useCabinetBorders } from "@shared/lib";
import { LogoText } from "@shared/ui";
import type { ViewMode } from "../model";

interface CalendarHeaderProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  currentDate: Dayjs;
}

const VIEW_MODES: { key: ViewMode; label: string }[] = [
  { key: "day", label: "День" },
  { key: "week", label: "Неделя" },
  { key: "month", label: "Месяц" },
];

const TITLE_LETTER_GAP = 30;

const TRACK_BORDERED =
  "bg-slate-100/90! dark:bg-th-raised/90! backdrop-blur-md! ui-glass ui-glass--forced p-1! rounded-full! border! border-zinc-200! dark:border-th-high/50!";

const TAB_ACTIVE = {
  bordered:
    "bg-white! dark:bg-th-base! text-slate-800! dark:text-slate-100! ring-1! ring-zinc-200! dark:ring-th-high/50!",
  borderless:
    "bg-[rgb(var(--th-accent-rgb)/0.14)]! dark:bg-[rgb(var(--th-accent-rgb)/0.3)]! text-th-accent-700! dark:text-th-accent-200!",
};

export const CalendarHeader = memo(({
  viewMode,
  setViewMode,
  currentDate,
}: CalendarHeaderProps) => {
  const { hasBorders } = useCabinetBorders();

  const formatHeaderTitle = () => {
    if (viewMode === "month") {
      const monthName = currentDate.locale("ru").format("MMMM");
      const year = currentDate.format("YYYY");
      return `${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`;
    }
    if (viewMode === "week") {
      const start = currentDate.startOf("isoWeek");
      const end = start.add(6, "day");
      return `${start.locale("ru").format("D MMMM")} – ${end.locale("ru").format("D MMMM YYYY")}`;
    }
    return currentDate.locale("ru").format("dddd, D MMMM YYYY");
  };

  const weekNumber = currentDate.isoWeek();
  const title = formatHeaderTitle();

  return (
    <div className="flex! items-center! justify-between! mb-4! w-full! gap-4! flex-wrap!">
      {/* Left Section: Title */}
      <div className="flex! items-center! gap-3! flex-wrap! min-w-0!">
        <div className="flex! flex-col! min-w-0!">
          <h2 className="text-xl! font-bold! text-slate-800! dark:text-slate-100! m-0! leading-tight! tracking-tight! capitalize!">
            {hasBorders ? (
              title
            ) : (
              <>
                <span className="sr-only">{title}</span>
                <LogoText
                  text={title}
                  letterGap={TITLE_LETTER_GAP}
                  align="start"
                  className="h-[18px] my-1"
                />
              </>
            )}
          </h2>
          {viewMode === "week" && (
            <span className="text-xs! font-medium! text-slate-400! dark:text-slate-500! mt-0.5!">
              Неделя {weekNumber}
            </span>
          )}
        </div>
      </div>

      {/* Right Mode Switcher Segmented Control */}
      <div className={cn("flex! items-center! gap-1!", hasBorders && TRACK_BORDERED)}>
        {VIEW_MODES.map(({ key, label }) => {
          const isActive = viewMode === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isActive}
              onClick={() => setViewMode(key)}
              className={`px-5! py-1.5! rounded-full! text-sm! font-semibold! transition-all! cursor-pointer! border-0! ${
                isActive
                  ? TAB_ACTIVE[hasBorders ? "bordered" : "borderless"]
                  : "text-slate-500! hover:text-slate-800! dark:text-slate-400! dark:hover:text-slate-200! bg-transparent!"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
});
