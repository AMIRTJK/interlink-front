import type { TDocumentStatus } from "../../Documents/model";
import type { IHrOption } from "../../common";
import type { IOrderItem } from "../model";

export const REGISTRY_VIEWS = ["table", "cards"] as const;
export type TRegistryView = (typeof REGISTRY_VIEWS)[number];

/** Значение «без отбора» у вида, подразделения и статуса. */
export const ALL = "all";
export type TStatusFilter = TDocumentStatus | typeof ALL;

/** Размер страницы из ТЗ — 24; остальные варианты кратны рядам карточек. */
export const ORDER_PAGE_SIZE_OPTIONS = [12, 24, 48, 96] as const;

/** Раньше этого дня приказов не бывает, а год при вводе проходит через «0002» и «0202». */
export const MIN_ORDER_DAY = "1900-01-01";
export const MAX_ORDER_DAY = "9999-12-31";

export interface IPeriod {
  /** `YYYY-MM-DD`; пусто — граница не задана. */
  from: string;
  to: string;
}

export interface IOrderFilters extends IPeriod {
  type: string;
  department: string;
  status: TStatusFilter;
}

export interface IFilterOptions {
  types: IHrOption[];
  departments: IHrOption[];
}

export type TRegistryDialog =
  | { kind: "create" | "analytics" | "serverForm" }
  | { kind: "view" | "remove"; key: string };

export interface IOrderViewProps {
  order: IOrderItem;
  /** Только что создан: кратко выделяем. */
  isNew: boolean;
  /** Адрес реестра с отбором: страница приказа вернёт к нему. */
  listSearch: string;
  onView: (order: IOrderItem) => void;
  onRemove: (order: IOrderItem) => void;
}
