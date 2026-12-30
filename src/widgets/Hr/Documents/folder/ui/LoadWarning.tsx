import { RefreshCw, TriangleAlert } from "lucide-react";
import { cn } from "@shared/lib";

interface IProps {
  isServerError: boolean;
  isLocalError: boolean;
  onRetry: () => void;
  className?: string;
}

/** Один из источников документов не ответил: список виден, но неполный. */
export const LoadWarning = ({ isServerError, isLocalError, onRetry, className }: IProps) => {
  if (!isServerError && !isLocalError) return null;
  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-rose-300/60 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-800 dark:border-rose-800/50 dark:bg-rose-900/25 dark:text-rose-200",
        className,
      )}
    >
      <TriangleAlert size={14} className="shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 basis-48">
        {isServerError
          ? "Сервер не ответил: список может быть неполным."
          : "Не удалось прочитать документы, сохранённые в этом браузере."}
      </span>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md font-semibold underline-offset-2 outline-th-accent-500 hover:underline focus-visible:outline-2"
      >
        <RefreshCw size={12} aria-hidden /> Повторить
      </button>
    </div>
  );
};
