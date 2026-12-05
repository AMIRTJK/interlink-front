import { useMemo } from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import {
  IAnalyticsEventItem,
  IEntityResponse,
  unwrapEntity,
} from "../detailsModel";

/** Карточка одного события календаря, открытого из списка детализации. */
export const useAnalyticsEventDetailsQuery = (eventId: number | null) => {
  const options = useMemo(
    () => ({
      enabled: eventId !== null,
      staleTime: 2 * 60 * 1000,
      refetchOnWindowFocus: false,
    }),
    [eventId],
  );

  const query = useGetQuery<undefined, IEntityResponse<IAnalyticsEventItem>>({
    url:
      eventId === null
        ? undefined
        : ApiRoutes.GET_EVENT_BY_ID.replace(":id", String(eventId)),
    useToken: true,
    options,
  });

  return {
    event: unwrapEntity<IAnalyticsEventItem>(query.data),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};
