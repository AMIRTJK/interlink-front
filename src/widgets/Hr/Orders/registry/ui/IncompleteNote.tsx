import { RefreshCw, TriangleAlert } from "lucide-react";
import { COMMON_TEXTS } from "@shared/config";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";

interface IProps {
  isLocalError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
}

/** Один из источников не ответил: приказы второго остаются на экране. */
export const IncompleteNote = ({ isLocalError, isRetrying, onRetry }: IProps) => (
  <div
    role="alert"
    className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-rose-300/60 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-900 dark:border-rose-800/50 dark:bg-rose-900/25 dark:text-rose-200"
  >
    <TriangleAlert size={15} className="shrink-0" aria-hidden />
    <span className="min-w-0 flex-1 basis-60">
      {isRetrying
        ? "Загружаем приказы ещё раз…"
        : `${
            isLocalError
              ? "Не удалось прочитать приказы, созданные в этом браузере."
              : "Приказы с сервера не загрузились."
          } Список и количество ниже неполные.`}
    </span>
    <button
      type="button"
      onClick={onRetry}
      disabled={isRetrying}
      className={`${SECONDARY_BUTTON_CLASS} disabled:cursor-default disabled:opacity-60`}
    >
      <RefreshCw size={13} aria-hidden />
      {COMMON_TEXTS.retry}
    </button>
  </div>
);
