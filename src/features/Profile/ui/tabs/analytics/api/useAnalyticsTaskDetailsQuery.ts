import { useMemo } from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import {
  IAnalyticsTaskItem,
  IEntityResponse,
  unwrapEntity,
} from "../detailsModel";

/** Карточка одной личной задачи, открытой из списка детализации. */
export const useAnalyticsTaskDetailsQuery = (taskId: number | null) => {
  const options = useMemo(
    () => ({
      enabled: taskId !== null,
      staleTime: 2 * 60 * 1000,
      refetchOnWindowFocus: false,
    }),
    [taskId],
  );

  const query = useGetQuery<undefined, IEntityResponse<IAnalyticsTaskItem>>({
    url:
      taskId === null
        ? undefined
        : ApiRoutes.PERSONAL_TASKS_BY_ID.replace(":id", String(taskId)),
    useToken: true,
    options,
  });

  return {
    task: unwrapEntity<IAnalyticsTaskItem>(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};
