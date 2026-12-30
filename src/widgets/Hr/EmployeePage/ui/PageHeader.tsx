import { Pencil } from "lucide-react";
import { cn } from "@shared/lib";
import { getArchiveAction } from "../../Employees/archive";
import type { IEmployee } from "../../Employees/model";
import { Avatar, StatusChip } from "../../Employees/parts";
import { PANEL_CLASS } from "../model";

interface IProps {
  employee: IEmployee;
  onEdit: () => void;
  onArchive: () => void;
}

const BUTTON_CLASS =
  "ui-glass-soft flex h-8 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium outline-th-accent-500 transition-colors focus-visible:outline-2 sm:flex-none dark:border-th-higher/60 dark:bg-th-high";

export const PageHeader = ({ employee, onEdit, onArchive }: IProps) => {
  const { label, Icon } = getArchiveAction(employee);
  return (
    <header
      className={cn(PANEL_CLASS, "flex flex-col gap-4 p-5 shadow-sm sm:flex-row sm:items-start")}
    >
      <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
        <Avatar
          e={employee}
          size={84}
          rounded="rounded-[20px]"
          className="border border-white text-2xl dark:border-white/15"
        />
        <div className="min-w-0 flex-1">
          <h1 className="break-words text-lg font-semibold leading-snug text-slate-800 sm:text-xl dark:text-slate-100">
            {employee.fullName}
          </h1>
          <p className="mb-2 mt-0.5 break-words text-sm text-slate-500 dark:text-slate-400">
            {employee.position}
          </p>
          <StatusChip status={employee.status} className="ring-1 ring-inset ring-current/20" />
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={onEdit}
          className={cn(
            BUTTON_CLASS,
            "text-slate-700 hover:border-th-accent-300 hover:text-th-accent-700 dark:text-slate-200 dark:hover:text-th-accent-300",
          )}
        >
          <Pencil size={14} aria-hidden /> Изменить
        </button>
        <button
          type="button"
          onClick={onArchive}
          className={cn(
            BUTTON_CLASS,
            "text-amber-700 hover:border-amber-400 dark:text-amber-400 dark:hover:border-amber-400/50",
          )}
        >
          <Icon size={14} aria-hidden /> {label}
        </button>
      </div>
    </header>
  );
};
