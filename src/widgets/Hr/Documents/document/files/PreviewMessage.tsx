import { FileQuestion } from "lucide-react";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";

interface IProps {
  text: string;
  onRetry?: () => void;
}

/** Пояснение на месте просмотра файла. */
export const PreviewMessage = ({ text, onRetry }: IProps) => (
  <div className="flex h-full min-h-60 flex-col items-center justify-center gap-3 p-6 text-center">
    <FileQuestion size={32} strokeWidth={1.5} className="text-slate-400" aria-hidden />
    <p className="max-w-sm text-[13px] leading-5 text-slate-600 dark:text-slate-300">{text}</p>
    {onRetry && (
      <button type="button" onClick={onRetry} className={SECONDARY_BUTTON_CLASS}>
        Повторить
      </button>
    )}
  </div>
);
