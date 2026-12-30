import { TriangleAlert, UsersRound } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { getOverstaffText } from "./lib";
import type { IUnit } from "./model";

interface IProps {
  unit: IUnit;
  className?: string;
}

/** Занято / ставок. Превышение плана выделяется цветом, значком и подсказкой. */
export const StaffCount = ({ unit, className }: IProps) => {
  const overstaffText = getOverstaffText(unit);
  const Icon = overstaffText ? TriangleAlert : UsersRound;
  const count = (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 tabular-nums text-zinc-500 dark:text-slate-400",
        className,
        overstaffText && "font-semibold text-amber-600 dark:text-amber-400",
      )}
    >
      <Icon className="size-3" />
      {unit.staff}
      {(unit.planned > 0 || overstaffText) && ` / ${unit.planned}`}
    </span>
  );

  return overstaffText ? <Tooltip title={overstaffText}>{count}</Tooltip> : count;
};
