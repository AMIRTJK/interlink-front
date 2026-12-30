import { LoaderCircle, Plus } from "lucide-react";
import { cn } from "@shared/lib";
import {
  HINT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../Settings/common";

interface IProps {
  selectedCount: number;
  /** Почему создать пока нельзя; пусто — всё заполнено. */
  issue: string;
  isPending: boolean;
  onCancel: () => void;
  onCreate: () => void;
}

export const DialogFooter = ({ selectedCount, issue, isPending, onCancel, onCreate }: IProps) => (
  <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-zinc-200 px-4 py-3 sm:px-6 dark:border-th-high">
    <p role="status" className={cn(HINT_CLASS, "min-w-0 max-sm:w-full max-sm:empty:hidden")}>
      {issue}
    </p>
    <div className="flex items-center justify-end gap-2 max-sm:w-full">
      <button
        type="button"
        onClick={onCancel}
        disabled={isPending}
        className={cn(
          SECONDARY_BUTTON_CLASS,
          "h-9 px-4 text-[13px] disabled:cursor-default disabled:opacity-50",
        )}
      >
        Отмена
      </button>
      <button
        type="button"
        onClick={onCreate}
        disabled={isPending || issue !== ""}
        aria-busy={isPending}
        className={cn(
          PRIMARY_BUTTON_CLASS,
          "min-w-[204px] tabular-nums max-sm:min-w-0 max-sm:flex-1",
        )}
      >
        {isPending ? (
          <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden />
        ) : (
          <Plus size={16} aria-hidden />
        )}
        {isPending && "Создаём…"}
        {!isPending && (selectedCount > 1 ? `Создать приказы (${selectedCount})` : "Создать приказ")}
      </button>
    </div>
  </footer>
);
