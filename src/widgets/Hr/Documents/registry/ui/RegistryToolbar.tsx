import { BarChart3, LayoutGrid, List } from "lucide-react";
import { ToolButton } from "../../../common/ToolButton";
import { ToolSearch } from "../../../common/ToolSearch";
import { type IViewOption, ViewToggle } from "../../../common/ViewToggle";
import type { TRegistryView } from "../model";
import { DocumentsFilter, type IDocumentsFilterProps } from "./DocumentsFilter";

interface IProps extends IDocumentsFilterProps {
  search: string;
  onSearch: (value: string) => void;
  view: TRegistryView;
  onView: (view: TRegistryView) => void;
  onOpenAnalytics: () => void;
}

const VIEWS: IViewOption<TRegistryView>[] = [
  { key: "table", label: "Список", icon: List },
  { key: "cards", label: "Карточки", icon: LayoutGrid },
];

export const RegistryToolbar = ({
  search,
  onSearch,
  view,
  onView,
  onOpenAnalytics,
  ...filter
}: IProps) => (
  <div
    role="toolbar"
    aria-label="Управление реестром документов"
    className="flex flex-wrap items-center justify-center gap-2.5"
  >
    <DocumentsFilter {...filter} />
    <ToolButton label="Аналитика" icon={BarChart3} onClick={onOpenAnalytics} />
    <ViewToggle value={view} options={VIEWS} onChange={onView} />
    <ToolSearch
      value={search}
      onChange={onSearch}
      label="Поиск по сотруднику, документу, номеру и подразделению"
    />
  </div>
);
