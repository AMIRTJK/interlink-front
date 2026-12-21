import { useMemo } from "react";
import { IFilterItem } from "../model";

export const useFilterValues = (
  params: Record<string, unknown>,
  filters: IFilterItem[],
) =>
  useMemo(
    () =>
      filters.reduce<Record<string, unknown>>((acc, filter) => {
        if (params[filter.name]) {
          acc[filter.name] = params[filter.name];
        }
        return acc;
      }, {}),
    [filters, params],
  );
