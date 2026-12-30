import { BarChart3, LayoutGrid, List, Plus } from "lucide-react";
import { ToolButton } from "../../../common/ToolButton";
import { ToolSearch } from "../../../common/ToolSearch";
import { type IViewOption, ViewToggle } from "../../../common/ViewToggle";
import type { TRegistryView } from "../model";
import { type IOrdersFilterProps, OrdersFilter } from "./OrdersFilter";

interface IProps extends IOrdersFilterProps {
  search: string;
  onSearch: (value: string) => void;
  view: TRegistryView;
  onView: (view: TRegistryView) => void;
  onCreate: () => void;
  onOpenAnalytics: () => void;
}

const VIEWS: IViewOption<TRegistryView>[] = [
  { key: "table", label: "Таблица", icon: List },
  { key: "cards", label: "Карточки", icon: LayoutGrid },
];

export const RegistryToolbar = ({
  search,
  onSearch,
  view,
  onView,
  onCreate,
  onOpenAnalytics,
  ...filter
}: IProps) => (
  <div
    role="toolbar"
    aria-label="Управление реестром приказов"
    className="flex flex-wrap items-center justify-center gap-2.5"
  >
    <ToolButton label="Создать приказ" icon={Plus} onClick={onCreate} />
    <OrdersFilter {...filter} />
    <ToolButton label="Аналитика" icon={BarChart3} onClick={onOpenAnalytics} />
    <ViewToggle value={view} options={VIEWS} onChange={onView} />
    <ToolSearch
      value={search}
      onChange={onSearch}
      label="Поиск по номеру, названию, сотруднику, виду и подразделению"
    />
  </div>
);
