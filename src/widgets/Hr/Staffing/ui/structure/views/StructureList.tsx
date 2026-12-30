import { ChevronRight, UsersRound } from "lucide-react";
import { cn } from "@shared/lib";
import { AddChildButton } from "../AddChildButton";
import { PersonAvatar } from "../PersonAvatar";
import { UNIT_KIND_LABELS, type IUnitViewProps } from "../model";

interface IProps extends IUnitViewProps {
  collapsed: ReadonlySet<string>;
  onToggle: (id: string) => void;
}

const INDENT = 22;
const MAX_INDENT_DEPTH = 8;

export const StructureList = ({ rows, matches, collapsed, onToggle, ...props }: IProps) => (
  <div className="ui-glass min-w-0 overflow-hidden rounded-3xl border border-zinc-200 bg-white/40 shadow-xs dark:border-th-high/50 dark:bg-th-raised/90">
    <ul
      aria-label="Структура организации списком"
      className="divide-y divide-zinc-200/70 dark:divide-th-high/50"
    >
      {rows.map((unit) => {
        const isClosed = collapsed.has(unit.id);
        const isSelected = unit.id === props.selectedId;
        return (
          <li
            key={unit.id}
            data-kind={unit.kind}
            style={{ paddingLeft: 12 + Math.min(unit.depth, MAX_INDENT_DEPTH) * INDENT }}
            className={cn(
              "org-unit flex items-center gap-2 py-2 pr-3 transition-colors",
              isSelected ? "bg-th-accent-500/10" : "hover:bg-th-accent-500/5",
              matches && !matches.has(unit.id) && "opacity-55",
            )}
          >
            {unit.children.length > 0 ? (
              <button
                type="button"
                aria-expanded={!isClosed}
                aria-label={`${isClosed ? "Развернуть" : "Свернуть"} ветку: ${unit.name}`}
                onClick={() => onToggle(unit.id)}
                className="grid size-7 shrink-0 place-items-center rounded-lg text-zinc-500 hover:bg-th-accent-500/10 dark:text-slate-400"
              >
                <ChevronRight
                  className={cn(
                    "size-4 transition-transform motion-reduce:transition-none",
                    !isClosed && "rotate-90",
                  )}
                />
              </button>
            ) : (
              <span className="size-7 shrink-0" />
            )}
            <span className="org-kind-dot size-2.5 shrink-0 rounded-full" />
            <button
              type="button"
              aria-pressed={isSelected}
              aria-label={`${UNIT_KIND_LABELS[unit.kind]}: ${unit.name}`}
              onClick={() => props.onSelect(unit.id)}
              className="grid min-w-0 flex-1 gap-x-4 gap-y-0.5 rounded-lg py-1 text-left outline-hidden focus-visible:ring-2 focus-visible:ring-th-accent-500 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-center"
            >
              <span className="min-w-0">
                <span className="block break-words text-sm font-semibold text-zinc-800 dark:text-slate-100">
                  {unit.name}
                </span>
                <span className="org-unit-kind block text-[11px] font-medium">
                  {UNIT_KIND_LABELS[unit.kind]}
                </span>
              </span>
              <span className="flex min-w-0 items-center gap-2 text-xs text-zinc-800 dark:text-slate-100">
                {unit.headName ? (
                  <>
                    <PersonAvatar
                      name={unit.headName}
                      photo={unit.headPhoto}
                      className="size-6 rounded-full text-[9px]"
                    />
                    <span className="truncate">{unit.headName}</span>
                  </>
                ) : (
                  <span className="text-zinc-500 dark:text-slate-400">Руководитель не назначен</span>
                )}
              </span>
              <span className="inline-flex items-center gap-1 text-xs tabular-nums text-zinc-500 dark:text-slate-400">
                <UsersRound className="size-3.5" />
                {unit.staff}
                {unit.planned > 0 && ` / ${unit.planned}`}
              </span>
            </button>
            <AddChildButton unit={unit} onAddChild={props.onAddChild} className="size-7" />
          </li>
        );
      })}
    </ul>
    {rows.length === 0 && (
      <p className="px-6 py-12 text-center text-sm text-zinc-500 dark:text-slate-400">
        Ничего не найдено. Измените поиск или фильтр.
      </p>
    )}
  </div>
);
