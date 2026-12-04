import { ApiRoutes } from "@shared/api";
import { correspondencePermissionsKey } from "@entities/correspondence";

/** Ключи, которые сбрасываются после приглашения или отзыва визирующего. */
export const getVisorInvalidateKeys = (docId: string): string[] => [
  ApiRoutes.INTERNAL_VISORS.replace(":id", docId),
  ApiRoutes.INTERNAL_VISOR_CANDIDATES.replace(":id", docId),
  ApiRoutes.GET_INTERNAL_BY_ID.replace(":id", docId),
  ApiRoutes.GET_INTERNAL_INCOMING,
  ApiRoutes.GET_INTERNAL_COUNTERS,
  // Приглашение визирующего открывает создание поручения — контекстные
  // права по документу после этого меняются.
  correspondencePermissionsKey(docId),
];
