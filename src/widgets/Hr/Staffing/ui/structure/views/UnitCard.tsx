import { ChevronDown, UsersRound } from "lucide-react";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import { AddChildButton } from "../AddChildButton";
import { StaffList } from "../StaffList";
import { UnitHead } from "../UnitHead";
import { UNIT_KIND_LABELS, type IStaffToggleProps, type IUnit, type IUnitViewProps } from "../model";

interface IProps extends Omit<IUnitViewProps, "rows">, IStaffToggleProps {
  unit: IUnit;
  isCompact?: boolean;
}

export const UnitCard = ({ unit, isCompact = false, matches, selectedId, ...props }: IProps) => {
  const isSelected = selectedId === unit.id;
  const isStaffOpen = props.expandedStaff.has(unit.id) && unit.people.length > 0;

  return (
    <article
      data-kind={unit.kind}
      className={cn(
        "org-unit org-structure-card relative rounded-2xl border p-4 shadow-xs",
        isSelected && "is-selected",
        matches && !matches.has(unit.id) && "opacity-45",
      )}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        aria-label={`${UNIT_KIND_LABELS[unit.kind]}: ${unit.name}`}
        onClick={() => props.onSelect(unit.id)}
        className="block w-full rounded-xl text-left outline-hidden focus-visible:ring-2 focus-visible:ring-th-accent-500"
      >
        <span className="flex items-center justify-between gap-2 pr-6">
          <span className="org-unit-kind truncate text-[10px] font-semibold uppercase tracking-[0.12em]">
            {UNIT_KIND_LABELS[unit.kind]}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] tabular-nums text-zinc-500 dark:text-slate-400">
            <UsersRound className="size-3" />
            {unit.staff}
            {unit.planned > 0 && ` / ${unit.planned}`}
          </span>
        </span>
        <span className="mt-2 block break-words text-sm font-semibold leading-5 text-zinc-800 dark:text-slate-100">
          {unit.name}
        </span>
        <span className="mt-1 block truncate text-[11px] text-zinc-500 dark:text-slate-400">
          {unit.parentName ? `Подчиняется: ${unit.parentName}` : "Верхний уровень структуры"}
        </span>
        <UnitHead unit={unit} className="mt-3" avatarClassName="size-8" />
      </button>
      <AddChildButton
        unit={unit}
        onAddChild={props.onAddChild}
        className="absolute right-3 top-3"
      />
      <div
        className={cn(
          "flex gap-2",
          isCompact ? "mt-2 flex-col items-start" : "mt-3 items-center justify-between",
        )}
      >
        <span className="text-[11px] text-zinc-500 dark:text-slate-400">
          {unit.children.length > 0
            ? `Подчинённых элементов: ${unit.children.length}`
            : "Нет подчинённых элементов"}
        </span>
        <If is={unit.people.length > 0}>
          <button
            type="button"
            aria-expanded={isStaffOpen}
            aria-label={`${isStaffOpen ? "Скрыть" : "Показать"} сотрудников: ${unit.name}`}
            onClick={() => props.onToggleStaff(unit.id)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-th-accent-600 hover:bg-th-accent-500/10 dark:text-th-accent-400",
              isCompact && "w-full justify-between",
            )}
          >
            <UsersRound className="size-3.5" />
            Сотрудники · {unit.people.length}
            <ChevronDown
              className={cn("size-3 transition-transform", isStaffOpen && "rotate-180")}
            />
          </button>
        </If>
      </div>
      <If is={isStaffOpen}>
        <div className="org-staff-panel mt-3 overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-500/5 pt-1 dark:border-th-high/50">
          <StaffList people={unit.people} unitName={unit.name} />
        </div>
      </If>
    </article>
  );
};
