import { useMemo } from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import {
  DETAILS_PER_PAGE,
  IAnalyticsEventItem,
  IPaginatedResponse,
  unwrapList,
} from "../detailsModel";

interface IArgs {
  month: number;
  year?: number;
  page: number;
  enabled: boolean;
}

interface IParams {
  month: number;
  year?: number;
  page: number;
  per_page: number;
}

/**
 * События выбранного месяца (месяц определяется датой начала события).
 * Без year бэкенд берёт текущий год.
 */
export const useAnalyticsEventsQuery = ({
  month,
  year,
  page,
  enabled,
}: IArgs) => {
  const params = useMemo<IParams>(
    () => ({
      month,
      ...(year ? { year } : {}),
      page,
      per_page: DETAILS_PER_PAGE,
    }),
    [month, year, page],
  );

  const options = useMemo(
    () => ({
      enabled,
      staleTime: 2 * 60 * 1000,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
    }),
    [enabled],
  );

  const query = useGetQuery<IParams, IPaginatedResponse<IAnalyticsEventItem>>({
    url: ApiRoutes.PERSONAL_ANALYTICS_EVENTS,
    params,
    useToken: true,
    options,
  });

  const { items, total } = unwrapList(query.data);

  return {
    items,
    total,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: query.refetch,
  };
};
