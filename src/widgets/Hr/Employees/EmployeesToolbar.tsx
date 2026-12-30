import {
  Archive,
  BarChart3,
  Funnel,
  LayoutGrid,
  Settings,
  Table as TableIcon,
  UserPlus,
} from "lucide-react";
import { ToolButton } from "../common/ToolButton";
import { ToolSearch } from "../common/ToolSearch";
import { type IViewOption, ViewToggle } from "../common/ViewToggle";
import type { TEmployeesView } from "./model";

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

const VIEWS: IViewOption<TEmployeesView>[] = [
  { key: "table", label: "Таблица", icon: TableIcon },
  { key: "cards", label: "Карточки", icon: LayoutGrid },
];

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

    <ViewToggle value={view} options={VIEWS} onChange={onView} />

    <ToolButton
      label={isArchiveView ? "Показать работающих" : "Архив"}
      icon={Archive}
      onClick={() => onArchiveView(!isArchiveView)}
      isPressed={isArchiveView}
    />
    <ToolButton label="Настройки HR" icon={Settings} onClick={onOpenSettings} />
    <ToolSearch value={search} onChange={onSearch} label="Поиск сотрудников" />
  </div>
);
