import { CircleAlert, CircleCheck, RotateCcw } from "lucide-react";
import { IconButton } from "../../../Settings/common";

interface IProps {
  isDirty: boolean;
  isBusy: boolean;
  onReset: () => void;
}

export const SaveState = ({ isDirty, isBusy, onReset }: IProps) => (
  <>
    <p
      role="status"
      className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"
    >
      {isDirty ? (
        <CircleAlert size={14} className="shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
      ) : (
        <CircleCheck size={14} className="shrink-0" aria-hidden />
      )}
      {isDirty ? "Есть несохранённые изменения" : "Все изменения сохранены"}
    </p>
    <IconButton
      label="Отменить несохранённые изменения"
      icon={<RotateCcw size={15} />}
      onClick={onReset}
      disabled={!isDirty || isBusy}
    />
  </>
);
