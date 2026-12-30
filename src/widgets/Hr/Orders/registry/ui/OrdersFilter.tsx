import { useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@shared/lib";
import { HrSelect } from "../../../common";
import { ToolButton } from "../../../common/ToolButton";
import { DOCUMENT_STATUSES } from "../../../Documents/model";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { ORDER_STATUS_META } from "../../ordersStore";
import { hasFilters } from "../lib";
import { ALL, type IFilterOptions, type IOrderFilters, type TStatusFilter } from "../model";
import { FilterPopover } from "./FilterPopover";
import { PeriodFields } from "./PeriodFields";

export interface IOrdersFilterProps {
  options: IFilterOptions;
  filters: IOrderFilters;
  onFilters: (patch: Partial<IOrderFilters>) => void;
  onResetFilters: () => void;
}

const STATUS_OPTIONS = [
  { value: ALL, label: "Все статусы" },
  ...DOCUMENT_STATUSES.map((status) => ({ value: status, label: ORDER_STATUS_META[status].label })),
];

/** Кнопка фильтра: вид, подразделение, статус и даты приказов. */
export const OrdersFilter = ({
  options,
  filters,
  onFilters,
  onResetFilters,
}: IOrdersFilterProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isMarked = hasFilters(filters);

  return (
    <FilterPopover
      title="Фильтры приказов"
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      triggerRef={triggerRef}
      trigger={
        <ToolButton
          ref={triggerRef}
          label="Фильтр"
          icon={SlidersHorizontal}
          isMarked={isMarked}
          isExpanded={isOpen}
          popupKind="dialog"
        />
      }
    >
      <HrSelect
        label="Вид приказа"
        value={filters.type}
        options={[{ value: ALL, label: "Все виды" }, ...options.types]}
        onChange={(type) => onFilters({ type })}
      />
      <HrSelect
        label="Подразделение"
        value={filters.department}
        options={[{ value: ALL, label: "Все подразделения" }, ...options.departments]}
        onChange={(department) => onFilters({ department })}
      />
      <HrSelect
        label="Статус приказа"
        value={filters.status}
        options={STATUS_OPTIONS}
        // Список собран из тех же статусов, поэтому чужого значения здесь не будет.
        onChange={(status) => onFilters({ status: status as TStatusFilter })}
      />
      <PeriodFields period={filters} onChange={onFilters} />
      <button
        type="button"
        onClick={onResetFilters}
        // Не `disabled`: погасшая кнопка теряет фокус, и Escape перестаёт закрывать панель.
        aria-disabled={!isMarked}
        className={cn(
          SECONDARY_BUTTON_CLASS,
          "h-9 w-full aria-disabled:cursor-default aria-disabled:opacity-60",
        )}
      >
        Сбросить фильтры
      </button>
    </FilterPopover>
  );
};
