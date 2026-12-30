import { CloudOff } from "lucide-react";
import { cn } from "@shared/lib";

interface IProps {
  /** Что именно временное: «Настройки хранятся только в этом браузере». */
  children?: React.ReactNode;
  /** Короткая метка рядом с заголовком или полем вместо строки во всю ширину. */
  isCompact?: boolean;
  className?: string;
}

/** Пометка временной части интерфейса, для которой ещё нет API. */
export const NoBackendNote = ({ children, isCompact, className }: IProps) =>
  isCompact ? (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800 dark:bg-amber-900/35 dark:text-amber-300",
        className,
      )}
    >
      <CloudOff size={11} aria-hidden />
      {children ?? "Бэкенда нет"}
    </span>
  ) : (
    <p
      className={cn(
        "flex items-start gap-2 rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900 dark:border-amber-800/50 dark:bg-amber-900/25 dark:text-amber-200",
        className,
      )}
    >
      <CloudOff size={14} className="mt-[3px] shrink-0" aria-hidden />
      <span className="min-w-0">
        <b className="font-semibold">Бэкенда пока нет.</b> {children}
      </span>
    </p>
  );
