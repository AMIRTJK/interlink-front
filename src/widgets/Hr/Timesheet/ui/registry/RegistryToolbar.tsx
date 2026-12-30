import { useState } from "react";
import { BarChart3, LayoutGrid, List, Plus, Search, Settings, X } from "lucide-react";
import { cn } from "@shared/lib";
import { ToolButton, Tooltip } from "@shared/ui";
import type { TTimesheetData } from "../../api/useTimesheetData";
import { OrganizationSelect } from "../common/OrganizationSelect";
import { StateFilter } from "./StateFilter";

export const REGISTRY_VIEWS = ["list", "cards"] as const;
export type TRegistryView = (typeof REGISTRY_VIEWS)[number];

const VIEW_META = {
  list: { label: "Реестр", icon: List },
  cards: { label: "Карточки", icon: LayoutGrid },
} as const;

const GROUP =
  "ui-glass-soft flex h-9 items-center rounded-xl border border-zinc-200 bg-white dark:border-th-high/50 dark:bg-th-raised";

interface IProps {
  organization: TTimesheetData["organization"];
  view: TRegistryView;
  onViewChange: (view: TRegistryView) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onCreate: () => void;
  onOpenAnalytics: () => void;
  onOpenSettings: () => void;
}

export const RegistryToolbar = ({ organization, view, search, ...props }: IProps) => {
  const [isSearchOpen, setIsSearchOpen] = useState(!!search);

  return (
    <div
      role="toolbar"
      aria-label="Действия с табелями"
      className="ui-toolbar flex flex-wrap items-center justify-center gap-2.5"
    >
      <OrganizationSelect organization={organization} />
      <ToolButton label="Создать табель" icon={Plus} motion="add" onClick={props.onCreate} />
      <StateFilter />
      <ToolButton
        label="Аналитика табелей"
        icon={BarChart3}
        motion="analytics"
        onClick={props.onOpenAnalytics}
      />
      <div className={cn(GROUP, "gap-0.5 px-1 shadow-xs")}>
        {REGISTRY_VIEWS.map((item) => {
          const { label, icon: Icon } = VIEW_META[item];
          return (
            <Tooltip key={item} title={label}>
              <button
                type="button"
                aria-label={label}
                data-motion="switch"
                aria-pressed={view === item}
                onClick={() => props.onViewChange(item)}
                className={cn(
                  "grid size-7 place-items-center rounded-lg text-zinc-700 dark:text-slate-300",
                  view === item && "bg-th-accent-500/15 text-th-accent-700 dark:text-th-accent-300",
                )}
              >
                <Icon className="size-4" />
              </button>
            </Tooltip>
          );
        })}
      </div>
      <ToolButton
        label="Настройки табеля"
        icon={Settings}
        motion="settings"
        onClick={props.onOpenSettings}
      />
      {isSearchOpen ? (
        <div className={cn(GROUP, "max-w-full gap-2 pl-3 pr-1")}>
          <Search className="size-4 shrink-0 text-zinc-500 dark:text-slate-400" />
          <input
            autoFocus
            aria-label="Поиск по табелям"
            placeholder="Месяц или подразделение"
            value={search}
            onChange={(event) => props.onSearchChange(event.target.value)}
            className="h-7 w-56 bg-transparent text-sm text-zinc-800 outline-none placeholder:text-zinc-500 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
          <button
            type="button"
            aria-label="Закрыть поиск"
            onClick={() => {
              props.onSearchChange("");
              setIsSearchOpen(false);
            }}
            className="grid size-7 shrink-0 place-items-center rounded-lg text-zinc-700 dark:text-slate-300"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <ToolButton
          label="Поиск по табелям"
          icon={Search}
          motion="search"
          onClick={() => setIsSearchOpen(true)}
        />
      )}
    </div>
  );
};
