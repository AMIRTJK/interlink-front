import { cn } from "@shared/lib";
import { HrDialog } from "../../../common";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "../../../Settings/common";

interface IProps {
  isBusy: boolean;
  /** Не передан — сохранить уже нельзя: документ вышел из черновика. */
  onSave?: () => void;
  onDiscard: () => void;
  onClose: () => void;
}

export const LeaveDialog = ({ isBusy, onSave, onDiscard, onClose }: IProps) => (
  <HrDialog label="Уйти без сохранения?" onClose={onClose} className="max-w-md">
    <div className="min-h-0 overflow-y-auto p-6">
      <h2 className="pr-8 text-lg font-semibold leading-snug">Уйти без сохранения?</h2>
      <p className="mt-1 text-[13px] leading-5 text-slate-600 dark:text-slate-300">
        В документе есть несохранённые изменения. Если уйти сейчас, они пропадут.
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onDiscard}
          disabled={isBusy}
          className={cn(
            SECONDARY_BUTTON_CLASS,
            "h-9 px-4 text-[13px] text-rose-600 hover:text-rose-700 disabled:opacity-50 dark:text-rose-400 dark:hover:text-rose-300",
          )}
        >
          Уйти без сохранения
        </button>
        {onSave && (
          <button type="button" onClick={onSave} disabled={isBusy} className={PRIMARY_BUTTON_CLASS}>
            Сохранить и уйти
          </button>
        )}
      </div>
    </div>
  </HrDialog>
);
