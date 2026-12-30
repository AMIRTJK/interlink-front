import { RefreshCw, TriangleAlert } from "lucide-react";
import { COMMON_TEXTS } from "@shared/config";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common/styles";

interface IProps {
  isServerError: boolean;
  isLocalError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
}

const getText = (isServerError: boolean, isLocalError: boolean) => {
  if (isServerError && isLocalError) return "Документы не загрузились.";
  if (isLocalError) return "Не удалось прочитать документы, созданные в этом браузере.";
  return "Документы с сервера не загрузились.";
};

/** Один из источников не ответил: список сотрудников остаётся на экране. */
export const IncompleteNote = ({ isServerError, isLocalError, isRetrying, onRetry }: IProps) => (
  <div
    role="alert"
    className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-rose-300/60 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-900 dark:border-rose-800/50 dark:bg-rose-900/25 dark:text-rose-200"
  >
    <TriangleAlert size={15} className="shrink-0" aria-hidden />
    <span className="min-w-0 flex-1 basis-60">
      {isRetrying
        ? "Загружаем документы ещё раз…"
        : `${getText(isServerError, isLocalError)} Количество и статусы ниже неполные.`}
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
