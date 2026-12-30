import { UserRound } from "lucide-react";
import { cn } from "@shared/lib";
import type { IUnit } from "./model";
import { PersonAvatar } from "./PersonAvatar";

interface IProps {
  unit: IUnit;
  className?: string;
  avatarClassName?: string;
}

export const UnitHead = ({ unit, className, avatarClassName = "size-7" }: IProps) => (
  <span className={cn("flex min-w-0 items-center gap-2", className)}>
    {unit.headName ? (
      <PersonAvatar
        name={unit.headName}
        photo={unit.headPhoto}
        className={cn("rounded-full text-[10px]", avatarClassName)}
      />
    ) : (
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-full border border-dashed border-zinc-300 text-zinc-500 dark:border-th-higher dark:text-slate-400",
          avatarClassName,
        )}
      >
        <UserRound className="size-3.5" />
      </span>
    )}
    <span
      className={cn(
        "truncate text-xs",
        unit.headName ? "text-zinc-800 dark:text-slate-100" : "text-zinc-500 dark:text-slate-400",
      )}
    >
      {unit.headName || "Руководитель не назначен"}
    </span>
  </span>
);
