import { AlertTriangle, RotateCcw } from "lucide-react";

interface IProps {
  onRetry?: () => void;
  title?: string;
  description?: string;
}

/** Заглушка упавшего блока: остальной экран продолжает работать. */
export const BlockErrorFallback = ({
  onRetry,
  title = "Не удалось отобразить блок",
  description = "Произошла непредвиденная ошибка. Попробуйте ещё раз.",
}: IProps) => (
  <div
    role="alert"
    className="flex flex-col items-center justify-center gap-3 rounded-2xl p-6 text-center bg-white dark:bg-th-raised/90 border border-zinc-200 dark:border-th-high/50 ui-glass"
  >
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500 dark:text-red-400">
      <AlertTriangle size={20} aria-hidden />
    </div>
    <div>
      <p className="text-sm font-semibold text-zinc-800 dark:text-slate-100">{title}</p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-slate-400">{description}</p>
    </div>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 rounded-xl bg-th-accent-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-th-accent-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-th-accent-500/40 cursor-pointer"
      >
        <RotateCcw size={14} aria-hidden />
        Повторить
      </button>
    )}
  </div>
);

/** Готовый `fallback` для `ErrorBoundary` с кнопкой «Повторить». */
export const renderBlockErrorFallback = (reset: () => void) => (
  <BlockErrorFallback onRetry={reset} />
);
