import type { IFilterItem } from "../model";

/** Имена параметров адреса, которыми управляют фильтры: у диапазона их два. */
export const getFilterParamNames = (filters: IFilterItem[]): string[] =>
  filters.flatMap(({ name, rangeNames }) => rangeNames ?? [name]);

/**
 * Применённые фильтры из адреса. Берём только объявленные: чужой параметр из
 * ссылки не должен уходить на сервер.
 */
export const pickFilterParams = (
  params: Record<string, string>,
  filters: IFilterItem[],
): Record<string, string> => {
  const names = getFilterParamNames(filters);
  return Object.fromEntries(
    Object.entries(params).filter(
      ([name, value]) => value && names.includes(name),
    ),
  );
};
