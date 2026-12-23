import { useState, useRef, useEffect, type ReactNode } from "react";
import { BarChart3, Funnel, LayoutGrid, Table as TableIcon, UserPlus } from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { EmployeesFilter } from "./EmployeesFilter";
import { EmployeesSearch } from "./EmployeesSearch";
import {
  EMPTY_EMPLOYEES_FILTERS,
  IEmployeesFilters,
  TEmployeesView,
  TOOL_SURFACE_CLASS,
  hasActiveFilters,
} from "./model";

interface IProps {
  search: string;
  onSearch: (v: string) => void;
  view: TEmployeesView;
  onView: (v: TEmployeesView) => void;
  filters: IEmployeesFilters;
  onApplyFilters: (f: IEmployeesFilters) => void;
  departments: { id: number; name: string }[];
  onOpenAnalytics: () => void;
  onCreate: () => void;
}

const TOOL_BUTTON_CLASS = cn(
  TOOL_SURFACE_CLASS,
  "relative flex size-10 cursor-pointer items-center justify-center outline-th-accent-500 transition-colors hover:text-th-accent-600 hover:ring-th-accent-500/40 focus-visible:outline-2 dark:hover:text-th-accent-400",
);

const VIEWS: { key: TEmployeesView; label: string; icon: ReactNode }[] = [
  { key: "table", label: "Таблица", icon: <TableIcon size={17} strokeWidth={1.75} /> },
  { key: "cards", label: "Карточки", icon: <LayoutGrid size={17} strokeWidth={1.75} /> },
];

export const EmployeesToolbar = ({
  search,
  onSearch,
  view,
  onView,
  filters,
  onApplyFilters,
  departments,
  onOpenAnalytics,
  onCreate,
}: IProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [showFilter, setShowFilter] = useState(false);
  const [draft, setDraft] = useState<IEmployeesFilters>(filters);
  const isFiltered = hasActiveFilters(filters);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setShowFilter(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const openFilter = () => {
    setDraft(filters);
    setShowFilter((v) => !v);
  };

  return (
    // z-20: список фильтра выше карточек и таблицы, но ниже липкой шапки (z-50).
    <div className="relative z-20 flex flex-wrap items-center justify-center gap-[9px]">
      <Tooltip title="Создать">
        <button type="button" onClick={onCreate} aria-label="Создать" className={TOOL_BUTTON_CLASS}>
          <UserPlus size={18} strokeWidth={1.75} />
        </button>
      </Tooltip>

      {/* На узком экране список центрируется по всему ряду, а не по кнопке:
          под кнопкой он вышел бы за левый край окна. */}
      <div
        className="lg:relative"
        ref={ref}
        onKeyDown={(e) => {
          if (e.key === "Escape") setShowFilter(false);
        }}
      >
        <Tooltip title={showFilter ? "" : "Фильтр"}>
          <button
            type="button"
            onClick={openFilter}
            aria-label={isFiltered ? "Фильтр, применён" : "Фильтр"}
            aria-expanded={showFilter}
            className={TOOL_BUTTON_CLASS}
          >
            <Funnel size={18} strokeWidth={1.75} />
            <If is={isFiltered}>
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-th-accent-600 dark:bg-th-accent-400" />
            </If>
          </button>
        </Tooltip>
        <If is={showFilter}>
          <EmployeesFilter
            draft={draft}
            setDraft={setDraft}
            departments={departments}
            onApply={() => {
              onApplyFilters(draft);
              setShowFilter(false);
            }}
            onReset={() => {
              setDraft(EMPTY_EMPLOYEES_FILTERS);
              onApplyFilters(EMPTY_EMPLOYEES_FILTERS);
              setShowFilter(false);
            }}
          />
        </If>
      </div>

      <Tooltip title="Аналитика">
        <button
          type="button"
          onClick={onOpenAnalytics}
          aria-label="Аналитика"
          aria-haspopup="dialog"
          className={TOOL_BUTTON_CLASS}
        >
          <BarChart3 size={18} strokeWidth={1.75} />
        </button>
      </Tooltip>

      <div
        role="group"
        aria-label="Вид списка"
        className={cn(TOOL_SURFACE_CLASS, "flex h-10 items-center gap-px p-1")}
      >
        {VIEWS.map(({ key, label, icon }) => (
          <Tooltip key={key} title={label}>
            <button
              type="button"
              onClick={() => onView(key)}
              aria-label={label}
              aria-pressed={view === key}
              className={cn(
                "flex h-8 w-[31px] cursor-pointer items-center justify-center rounded-lg outline-th-accent-500 transition-colors focus-visible:outline-2",
                view === key
                  ? "bg-th-accent-100/60 text-th-accent-600 dark:bg-th-accent-950/40 dark:text-th-accent-400"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200",
              )}
            >
              {icon}
            </button>
          </Tooltip>
        ))}
      </div>

      <EmployeesSearch value={search} onChange={onSearch} />
    </div>
  );
};
