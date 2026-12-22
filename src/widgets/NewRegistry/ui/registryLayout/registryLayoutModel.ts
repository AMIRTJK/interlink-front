import type { ReactNode } from "react";
import type { IRegistryLetter } from "../../lib/letter";
import type { RegistryConfig } from "../../lib/types";

export type ViewMode = "list" | "block" | "structure";

/** Оформление и параметры запроса одного статуса (вкладки) реестра. */
export interface IRegistryStatusConfig {
  label: string;
  icon: ReactNode;
  gradient: string;
  apiUrl?: string;
  apiParams?: Record<string, unknown>;
  paramKey?: "type";
  omitStatus?: boolean;
}

export interface IRegistryTab
  extends Pick<IRegistryStatusConfig, "label" | "icon" | "gradient"> {
  id: string;
  count: number;
}

/** Мета пагинации Laravel. */
export interface IRegistryMeta {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  from?: number | null;
  to?: number | null;
}

export type TRegistryFilterValue = string | null | undefined;
export type TRegistryFilters = Record<string, TRegistryFilterValue>;

/** Общие пропсы строки списка и карточки письма. */
export interface IDocumentViewProps {
  data: IRegistryLetter;
  statusData?: Partial<IRegistryStatusConfig>;
  activeStatusData?: IRegistryTab;
  fieldConfig: RegistryConfig;
  isHighlighted?: boolean;
  onClick: () => void;
}

export interface RegistryLayoutProps {
  documents: IRegistryLetter[];
  meta: IRegistryMeta;
  tabs: IRegistryTab[];
  activeTabId?: string;
  createButtonText?: string;
  onTabChange: (id: string) => void;
  onPageChange: (page: number) => void;
  onFilterApply: (filters: TRegistryFilters) => void;
  onFilterReset: () => void;
  onCardClick: (id: number) => void;
  onVersionClick?: (docId: number, versionId?: number, versionNum?: string) => void;
  onCreate: () => void;
  currentFilters: TRegistryFilters;
  statusConfig: Record<string, IRegistryStatusConfig>;
  fieldConfig: RegistryConfig; // Наш конфиг полей и действий
}
