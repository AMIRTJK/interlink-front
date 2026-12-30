import { Plus } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import type { IUnit } from "./model";

interface IProps {
  unit: IUnit;
  onAddChild: (unit: IUnit) => void;
  className?: string;
}

export const AddChildButton = ({ unit, onAddChild, className }: IProps) => (
  <Tooltip title="Добавить подчинённое">
    <button
      type="button"
      aria-label={`Добавить подчинённое: ${unit.name}`}
      onClick={() => onAddChild(unit)}
      className={cn(
        "org-unit-button org-unit-add grid size-6 shrink-0 place-items-center rounded-lg border text-zinc-500 dark:text-slate-400",
        className,
      )}
    >
      <Plus className="size-3.5" />
    </button>
  </Tooltip>
);
