import { useState } from "react";
import { Select } from "antd";
import { Columns3, LayoutGrid, List, Network, Plus, Search, X } from "lucide-react";
import { cn } from "@shared/lib";
import { ToolButton, Tooltip } from "@shared/ui";
import type { TStaffingViewMode } from "../../../model";
import type { TStaffing } from "../../../useStaffing";
import type { IUnit } from "../model";
import { ExportMenu } from "./ExportMenu";
import { KindFilter } from "./KindFilter";

const VIEWS = [
  { mode: "chart", label: "Схема", icon: Network },
  { mode: "list", label: "Список", icon: List },
  { mode: "cards", label: "Карточки", icon: LayoutGrid },
  { mode: "levels", label: "Уровни", icon: Columns3 },
] as const;

interface IProps {
  units: IUnit[];
  organization: TStaffing["state"]["organization"];
  viewMode: TStaffingViewMode;
  search: string;
  kind: string;
  onViewModeChange: (mode: TStaffingViewMode) => void;
  onSearchChange: (value: string) => void;
  onKindChange: (kind: string) => void;
  onAdd: () => void;
}

export const StructureToolbar = ({ units, organization, viewMode, search, ...props }: IProps) => {
  const [isSearchOpen, setIsSearchOpen] = useState(!!search);

  return (
    <div
      role="toolbar"
      aria-label="Действия со структурой"
      className="ui-toolbar flex flex-wrap items-center justify-center gap-2.5"
    >
      {organization.isSuperAdmin && (
        <Select
          showSearch
          optionFilterProp="label"
          className="h-9! w-56 max-w-full"
          aria-label="Организация"
          placeholder="Выберите организацию"
          value={organization.organizationId}
          options={organization.options}
          onChange={organization.setOrganizationId}
        />
      )}
      <ToolButton label="Добавить в структуру" icon={Plus} motion="add" onClick={props.onAdd} />
      <KindFilter units={units} value={props.kind} onChange={props.onKindChange} />
      <div className="ui-glass-soft flex h-9 items-center gap-0.5 rounded-xl border border-zinc-200 bg-white px-1 shadow-xs dark:border-th-high/50 dark:bg-th-raised">
        {VIEWS.map(({ mode, label, icon: Icon }) => (
          <Tooltip key={mode} title={label}>
            <button
              type="button"
              aria-label={label}
              data-motion="switch"
              aria-pressed={viewMode === mode}
              onClick={() => props.onViewModeChange(mode)}
              className={cn(
                "grid size-7 place-items-center rounded-lg text-zinc-700 dark:text-slate-300",
                viewMode === mode &&
                  "bg-th-accent-500/15 text-th-accent-700 dark:text-th-accent-300",
              )}
            >
              <Icon className="size-4" />
            </button>
          </Tooltip>
        ))}
      </div>
      {isSearchOpen ? (
        <div className="ui-glass-soft flex h-9 max-w-full items-center gap-2 rounded-xl border border-zinc-200 bg-white pl-3 pr-1 dark:border-th-high/50 dark:bg-th-raised">
          <Search className="size-4 shrink-0 text-zinc-500 dark:text-slate-400" />
          <input
            autoFocus
            aria-label="Поиск по структуре"
            placeholder="Подразделение или руководитель"
            value={search}
            onChange={(event) => props.onSearchChange(event.target.value)}
            className="h-7 w-52 bg-transparent text-sm text-zinc-800 outline-none placeholder:text-zinc-500 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
          <button
            type="button"
            aria-label="Закрыть поиск"
            onClick={() => {
              setIsSearchOpen(false);
              props.onSearchChange("");
            }}
            className="grid size-7 shrink-0 place-items-center rounded-lg text-zinc-700 dark:text-slate-300"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <ToolButton
          label="Поиск по структуре"
          icon={Search}
          motion="search"
          onClick={() => setIsSearchOpen(true)}
        />
      )}
      <ExportMenu />
    </div>
  );
};
