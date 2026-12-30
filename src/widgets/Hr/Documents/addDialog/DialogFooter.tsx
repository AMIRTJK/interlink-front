import type { ReactNode } from "react";
import { CheckCheck, LoaderCircle } from "lucide-react";
import { cn } from "@shared/lib";
import type { IEmployee } from "../../Employees/model";
import { Avatar } from "../../Employees/parts";
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from "../../Settings/common";
import { BATCH_MAX } from "../model";

interface IProps {
  employee: IEmployee;
  selectedCount: number;
  isLimitReached: boolean;
  isPending: boolean;
  onCancel: () => void;
  onCreate: () => void;
  /** Выбранные документы и недостающие сведения. */
  children: ReactNode;
}

export const DialogFooter = ({
  employee,
  selectedCount,
  isLimitReached,
  isPending,
  onCancel,
  onCreate,
  children,
}: IProps) => (
  <footer className="shrink-0 space-y-2.5 border-t border-zinc-200 px-4 py-3 sm:px-6 dark:border-th-high">
    {children}
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
      <div className="flex min-w-0 flex-1 basis-64 items-center gap-3">
        <Avatar e={employee} size={36} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {employee.fullName}
          </p>
          <p
            role="status"
            className={cn(
              "text-xs leading-[18px]",
              isLimitReached
                ? "font-medium text-amber-800 dark:text-amber-300"
                : "text-slate-500 dark:text-slate-400",
            )}
          >
            Выбрано: {selectedCount} из {BATCH_MAX}
            {isLimitReached && ". Больше за один раз нельзя: создайте эти, затем добавьте остальные"}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 max-sm:w-full">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className={cn(SECONDARY_BUTTON_CLASS, "h-9 px-4 text-[13px] disabled:cursor-default disabled:opacity-50")}
        >
          Отмена
        </button>
        <button
          type="button"
          onClick={onCreate}
          disabled={isPending || selectedCount === 0}
          aria-busy={isPending}
          className={cn(PRIMARY_BUTTON_CLASS, "min-w-[214px] tabular-nums max-sm:min-w-0 max-sm:flex-1")}
        >
          {isPending ? (
            <LoaderCircle size={16} className="animate-spin motion-reduce:animate-none" aria-hidden />
          ) : (
            <CheckCheck size={16} aria-hidden />
          )}
          {isPending ? "Создаём…" : `Создать документы (${selectedCount})`}
        </button>
      </div>
    </div>
  </footer>
);
