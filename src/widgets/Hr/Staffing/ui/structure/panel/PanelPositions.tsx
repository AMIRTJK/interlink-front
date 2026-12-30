import { Pencil, Plus, Trash2, UserPlus, type LucideIcon } from "lucide-react";
import { Tooltip } from "@shared/ui";
import type { IStaffingPosition } from "../../../model";

interface IProps {
  positions: IStaffingPosition[];
  onAdd: () => void;
  onAssign: (position: IStaffingPosition) => void;
  onEdit: (position: IStaffingPosition) => void;
  onDelete: (position: IStaffingPosition) => void;
}

const RowButton = ({
  label,
  icon: Icon,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
}) => (
  <Tooltip title={label}>
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-7 place-items-center rounded-lg text-zinc-500 hover:bg-th-accent-500/10 hover:text-th-accent-600 dark:text-slate-400 dark:hover:text-th-accent-400"
    >
      <Icon className="size-3.5" />
    </button>
  </Tooltip>
);

export const PanelPositions = ({ positions, onAdd, onAssign, onEdit, onDelete }: IProps) => (
  <section>
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-sm font-semibold text-zinc-800 dark:text-slate-100">
        Должности · {positions.length}
      </h3>
      <RowButton label="Добавить должность" icon={Plus} onClick={onAdd} />
    </div>
    <ul className="mt-2 space-y-1">
      {positions.map((position) => (
        <li key={position.id} className="flex items-center gap-1 rounded-xl p-2">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-zinc-800 dark:text-slate-100">
              {position.name}
            </span>
            <span className="block truncate text-xs tabular-nums text-zinc-500 dark:text-slate-400">
              {position.occupied} / {position.slots} · {position.salary.toLocaleString("ru-RU")}
            </span>
          </span>
          <RowButton
            label="Назначить сотрудника"
            icon={UserPlus}
            onClick={() => onAssign(position)}
          />
          <RowButton label="Изменить должность" icon={Pencil} onClick={() => onEdit(position)} />
          <RowButton label="Удалить должность" icon={Trash2} onClick={() => onDelete(position)} />
        </li>
      ))}
    </ul>
  </section>
);
