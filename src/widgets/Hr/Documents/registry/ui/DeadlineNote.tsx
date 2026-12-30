import { CalendarClock } from "lucide-react";
import { cn } from "@shared/lib";
import type { TDeadline } from "../model";

interface IProps {
  counts: Record<TDeadline, number>;
  className?: string;
}

/** Предупреждение о сроках документов: просроченные важнее истекающих. */
export const DeadlineNote = ({ counts: { expired, expiring }, className }: IProps) => {
  if (expired + expiring === 0) return null;
  const parts = [
    expired > 0 && `Просрочено: ${expired}`,
    expiring > 0 && `Истекает срок: ${expiring}`,
  ].filter((part) => part !== false);

  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-1 text-[11.5px] font-medium",
        expired > 0 ? "text-rose-700 dark:text-rose-300" : "text-amber-800 dark:text-amber-300",
        className,
      )}
    >
      <CalendarClock size={13} className="shrink-0" aria-hidden />
      <span className="truncate">{parts.join(" · ")}</span>
    </span>
  );
};
