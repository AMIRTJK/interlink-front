import { ChevronDown, UsersRound } from "lucide-react";
import { cn } from "@shared/lib";
import { If, Tooltip } from "@shared/ui";
import { AddChildButton } from "../AddChildButton";
import { StaffList } from "../StaffList";
import { UnitHead } from "../UnitHead";
import { UNIT_KIND_LABELS, type IUnit } from "../model";
import { NODE_H, NODE_W, STAFF_PANEL_GAP, getStaffPanelHeight } from "./layout";

interface IProps {
  unit: IUnit;
  x: number;
  y: number;
  height: number;
  isSelected: boolean;
  isDimmed: boolean;
  isCollapsed: boolean;
  isStaffOpen: boolean;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  onToggleStaff: (id: string) => void;
  onAddChild: (unit: IUnit) => void;
}

const PILL =
  "org-unit-button absolute z-20 flex h-6 items-center rounded-full border text-[11px] font-semibold text-zinc-500 dark:text-slate-300";
const PILL_TOP = NODE_H - 12;

export const ChartNode = ({ unit, x, y, height, ...props }: IProps) => {
  const hasPeople = unit.people.length > 0;
  const isStaffOpen = props.isStaffOpen && hasPeople;
  const staffLabel = isStaffOpen ? "Скрыть сотрудников" : "Показать сотрудников";
  const branchLabel = props.isCollapsed ? "Развернуть ветку" : "Свернуть ветку";

  return (
    <div
      data-kind={unit.kind}
      className={cn("org-unit absolute left-0 top-0", props.isDimmed && "opacity-35")}
      style={{ width: NODE_W, height, transform: `translate(${x}px, ${y}px)` }}
    >
      <button
        type="button"
        aria-pressed={props.isSelected}
        aria-label={`${UNIT_KIND_LABELS[unit.kind]}: ${unit.name}`}
        onClick={() => props.onSelect(unit.id)}
        style={{ height: NODE_H }}
        className={cn(
          "org-unit-card flex w-full cursor-pointer flex-col rounded-2xl border p-3 text-left outline-hidden",
          props.isSelected && "is-selected",
        )}
      >
        <span className="flex w-full items-center justify-between gap-2">
          <span className="org-unit-kind truncate text-[10px] font-semibold uppercase tracking-[0.12em]">
            {UNIT_KIND_LABELS[unit.kind]}
          </span>
          {(unit.staff > 0 || unit.planned > 0) && (
            <span className="inline-flex shrink-0 items-center gap-1 pr-7 text-[11px] font-medium text-zinc-500 dark:text-slate-400">
              <UsersRound className="size-3" />
              {unit.staff}
              {unit.planned > 0 && ` / ${unit.planned}`}
            </span>
          )}
        </span>
        <span className="mt-1.5 line-clamp-2 break-words text-sm font-semibold leading-5 text-zinc-800 dark:text-slate-100">
          {unit.name}
        </span>
        <UnitHead unit={unit} className="mt-auto w-full" />
      </button>
      <AddChildButton
        unit={unit}
        onAddChild={props.onAddChild}
        className="absolute right-2 top-2"
      />
      <If is={hasPeople}>
        <Tooltip title={staffLabel}>
          <button
            type="button"
            aria-expanded={isStaffOpen}
            aria-label={`${staffLabel}: ${unit.name}`}
            onClick={() => props.onToggleStaff(unit.id)}
            style={{ top: PILL_TOP }}
            className={cn(PILL, "org-unit-staff-toggle left-3 gap-1 px-2")}
          >
            <UsersRound className="size-3.5" />
            {unit.people.length}
            <ChevronDown
              className={cn(
                "size-3 transition-transform motion-reduce:transition-none",
                isStaffOpen && "rotate-180",
              )}
            />
          </button>
        </Tooltip>
      </If>
      <If is={unit.children.length > 0}>
        <span
          style={{ top: PILL_TOP }}
          className={cn("absolute z-20", hasPeople ? "right-3" : "left-1/2 -translate-x-1/2")}
        >
          <Tooltip title={branchLabel}>
            <button
              type="button"
              aria-expanded={!props.isCollapsed}
              aria-label={`${branchLabel}: ${unit.name}`}
              onClick={() => props.onToggle(unit.id)}
              className={cn(PILL, "static min-w-6 justify-center gap-0.5 px-1.5")}
            >
              {props.isCollapsed ? (
                unit.children.length
              ) : (
                <ChevronDown className="size-3.5 rotate-180" />
              )}
            </button>
          </Tooltip>
        </span>
      </If>
      <If is={isStaffOpen}>
        <section
          aria-label={`Сотрудники подразделения: ${unit.name}`}
          onPointerDown={(event) => event.stopPropagation()}
          style={{ top: NODE_H + STAFF_PANEL_GAP, height: getStaffPanelHeight(unit.people.length) }}
          className="org-staff-panel ui-glass-overlay absolute inset-x-0 z-10 overflow-hidden rounded-2xl border border-zinc-200 bg-white/95 shadow-lg dark:border-th-high/50 dark:bg-th-raised/95"
        >
          <div className="flex h-8 items-center justify-between border-b border-zinc-200/70 px-3 text-[11px] font-semibold text-zinc-800 dark:border-th-high/50 dark:text-slate-100">
            <span>Сотрудники</span>
            <span className="rounded-full bg-th-accent-500/10 px-2 py-0.5 tabular-nums text-zinc-500 dark:text-slate-300">
              {unit.people.length}
            </span>
          </div>
          <StaffList people={unit.people} unitName={unit.name} />
        </section>
      </If>
    </div>
  );
};
