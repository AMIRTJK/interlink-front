import {
  Archive,
  BarChart3,
  Funnel,
  LayoutGrid,
  Settings,
  Table as TableIcon,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { If, Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { EmployeesSearch } from "./EmployeesSearch";
import { type TEmployeesView, TOOL_SURFACE_CLASS } from "./model";
import "./toolbar.css";

interface IProps {
  search: string;
  onSearch: (v: string) => void;
  view: TEmployeesView;
  onView: (v: TEmployeesView) => void;
  isFiltered: boolean;
  isArchiveView: boolean;
  onArchiveView: (isOn: boolean) => void;
  onOpenFilter: () => void;
  onOpenSettings: () => void;
  onOpenAnalytics: () => void;
  onCreate: () => void;
}

interface IToolButtonProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  /** Точка на кнопке: отбор применён. */
  isMarked?: boolean;
  /** Кнопка-переключатель: включён ли режим. */
  isPressed?: boolean;
}

const VIEWS: { key: TEmployeesView; label: string; icon: LucideIcon }[] = [
  { key: "table", label: "Таблица", icon: TableIcon },
  { key: "cards", label: "Карточки", icon: LayoutGrid },
];

const ToolButton = ({
  label,
  icon: Icon,
  onClick,
  isMarked = false,
  isPressed,
}: IToolButtonProps) => (
  <Tooltip title={label}>
    <button
      type="button"
      onClick={onClick}
      aria-label={isMarked ? `${label}, применён` : label}
      aria-haspopup={isPressed === undefined ? "dialog" : undefined}
      aria-pressed={isPressed}
      className={cn(
        TOOL_SURFACE_CLASS,
        "employees-tool employees-tool--lift relative flex size-9 shrink-0 cursor-pointer items-center justify-center outline-offset-2 outline-th-accent-500 focus-visible:outline-2",
        isPressed &&
          "border-th-accent-500 text-th-accent-600 dark:border-th-accent-500 dark:text-th-accent-400",
      )}
    >
      <Icon size={16} strokeWidth={1.75} aria-hidden />
      <If is={isMarked}>
        <span className="absolute right-0.5 top-0.5 size-2 rounded-full bg-th-accent-600 dark:bg-th-accent-400" />
      </If>
    </button>
  </Tooltip>
);

export const EmployeesToolbar = ({
  search,
  onSearch,
  view,
  onView,
  isFiltered,
  isArchiveView,
  onArchiveView,
  onOpenFilter,
  onOpenSettings,
  onOpenAnalytics,
  onCreate,
}: IProps) => (
  <div
    role="toolbar"
    aria-label="Управление списком сотрудников"
    className="flex flex-wrap items-center justify-center gap-2.5"
  >
    <ToolButton label="Создать" icon={UserPlus} onClick={onCreate} />
    <ToolButton label="Фильтр" icon={Funnel} onClick={onOpenFilter} isMarked={isFiltered} />
    <ToolButton label="Аналитика" icon={BarChart3} onClick={onOpenAnalytics} />

    <div
      role="group"
      aria-label="Вид списка"
      className={cn(TOOL_SURFACE_CLASS, "flex h-9 shrink-0 items-center gap-0.5 px-1")}
    >
      {VIEWS.map(({ key, label, icon: Icon }) => (
        <Tooltip key={key} title={label}>
          <button
            type="button"
            onClick={() => onView(key)}
            aria-label={label}
            aria-pressed={view === key}
            className={cn(
              "employees-tool-view flex size-7 cursor-pointer items-center justify-center rounded-full outline-th-accent-500 focus-visible:outline-2",
              view === key &&
                "bg-th-accent-50 text-th-accent-600 dark:bg-th-accent-950/60 dark:text-th-accent-400",
            )}
          >
            <Icon size={16} strokeWidth={1.75} aria-hidden />
          </button>
        </Tooltip>
      ))}
    </div>

    <ToolButton
      label={isArchiveView ? "Показать работающих" : "Архив"}
      icon={Archive}
      onClick={() => onArchiveView(!isArchiveView)}
      isPressed={isArchiveView}
    />
    <ToolButton label="Настройки HR" icon={Settings} onClick={onOpenSettings} />
    <EmployeesSearch value={search} onChange={onSearch} />
  </div>
);
