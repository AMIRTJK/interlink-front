import { Eye, Pencil, type LucideIcon } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { getArchiveAction } from "../archive";
import type { IEmployee } from "../model";

interface IProps {
  employee: IEmployee;
  onQuickView: (e: IEmployee) => void;
  onEdit: (e: IEmployee) => void;
  onArchive: (e: IEmployee) => void;
}

interface IActionProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  className: string;
}

const Action = ({ label, icon: Icon, onClick, className }: IActionProps) => (
  <Tooltip title={label}>
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg outline-th-accent-500 transition-colors focus-visible:outline-2",
        className,
      )}
    >
      <Icon size={14} aria-hidden />
    </button>
  </Tooltip>
);

export const RowActions = ({ employee, onQuickView, onEdit, onArchive }: IProps) => {
  const { hint, Icon } = getArchiveAction(employee);
  return (
    <div className="flex items-center justify-end gap-1">
      <Action
        label="Быстрый просмотр"
        icon={Eye}
        onClick={() => onQuickView(employee)}
        className="text-th-accent-600 hover:bg-th-accent-100 dark:text-th-accent-400 dark:hover:bg-th-accent-900/50"
      />
      <Action
        label="Изменить"
        icon={Pencil}
        onClick={() => onEdit(employee)}
        className="text-slate-600 hover:bg-slate-500/10 dark:text-slate-300 dark:hover:bg-th-high"
      />
      <Action
        label={hint}
        icon={Icon}
        onClick={() => onArchive(employee)}
        className="text-amber-700 hover:bg-amber-100 dark:text-amber-400 dark:hover:bg-amber-900/35"
      />
    </div>
  );
};
