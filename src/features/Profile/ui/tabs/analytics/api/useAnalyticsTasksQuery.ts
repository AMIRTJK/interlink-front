import { useMemo } from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import {
  DETAILS_PER_PAGE,
  IAnalyticsTaskItem,
  IPaginatedResponse,
  unwrapList,
} from "../detailsModel";
import { PersonalTaskPriority, PersonalTaskStatus } from "../lib";

interface IArgs {
  status?: PersonalTaskStatus;
  priority?: PersonalTaskPriority;
  page: number;
  enabled: boolean;
}

interface IParams {
  status?: PersonalTaskStatus;
  priority?: PersonalTaskPriority;
  page: number;
  per_page: number;
}

/**
 * Список личных задач, попавших в показатель аналитики
 * (фильтры status и priority сочетаются). Запрос включается только когда
 * детализация открыта — иначе вкладка тянула бы списки без нужды.
 */
export const useAnalyticsTasksQuery = ({
  status,
  priority,
  page,
  enabled,
}: IArgs) => {
  const params = useMemo<IParams>(
    () => ({
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      page,
      per_page: DETAILS_PER_PAGE,
    }),
    [status, priority, page],
  );

  const options = useMemo(
    () => ({
      enabled,
      // Список живёт короче сводки: его открывают точечно и ждут свежих данных.
      staleTime: 2 * 60 * 1000,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
    }),
    [enabled],
  );

  const query = useGetQuery<IParams, IPaginatedResponse<IAnalyticsTaskItem>>({
    url: ApiRoutes.PERSONAL_ANALYTICS_TASKS,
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
