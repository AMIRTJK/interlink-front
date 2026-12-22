import { parseUrlPage } from "@shared/lib";
import { pickFilterParams, type IFilterItem } from "@shared/ui";
import {
  REJECTED_TAB_KEY,
  REJECTION_TYPE_ALL,
  REJECTION_TYPE_PARAM,
} from "../../model";
import type { IRegistryStatusConfig } from "../registryLayout/registryLayoutModel";

const DEFAULT_PER_PAGE = 9;

interface IParams {
  /** Не задана у входящих в папке (`?folder_id`): статус тогда не отправляется. */
  currentTab?: string;
  /** Запись вкладки из STATUS_CONFIG (apiParams / paramKey / omitStatus). */
  currentConfig?: Pick<
    IRegistryStatusConfig,
    "apiParams" | "paramKey" | "omitStatus"
  >;
  /** Фильтры текущей вкладки: остальные параметры адреса серверу не нужны. */
  filters: IFilterItem[];
  searchParams: Record<string, string>;
  extraParams?: Record<string, unknown>;
}

/**
 * Параметры запроса списка реестра: фильтры из URL плюс параметр активной
 * вкладки — `type` либо `status`, в зависимости от её конфигурации.
 */
export const buildRegistryQueryParams = ({
  currentTab,
  currentConfig,
  filters,
  searchParams,
  extraParams,
}: IParams): Record<string, unknown> => {
  const params: Record<string, unknown> = {
    ...extraParams,
    ...(searchParams.folder_id ? { folder_id: searchParams.folder_id } : {}),
    ...pickFilterParams(searchParams, filters),
    ...currentConfig?.apiParams,
    page: parseUrlPage(searchParams.page ?? ""),
    per_page: Number(searchParams.per_page) || DEFAULT_PER_PAGE,
  };

  if (currentConfig?.paramKey === "type") {
    params.type = currentTab;
    delete params.status;
  } else if (!currentConfig?.omitStatus) {
    params.status = currentTab;
    delete params.type;
  }

  // Вкладка «Отменено»: сама вкладка в параметрах не участвует, а в `type`
  // уходит выбранный тип отклонения (all | approval | signature).
  if (currentTab === REJECTED_TAB_KEY) {
    params.type = searchParams[REJECTION_TYPE_PARAM] || REJECTION_TYPE_ALL;
    delete params[REJECTION_TYPE_PARAM];
    delete params.status;
  }

  return params;
};
