import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";
import { toOrganization, toOrganizationList } from "./lib";
import { ORGANIZATIONS_PAGE_SIZE, type IOrganization, type IOrganizationList } from "./model";

const STALE_TIME = 5 * 60 * 1000;
const LIST_PARAMS = { per_page: ORGANIZATIONS_PAGE_SIZE };

/** Он же — ключ кэша, по которому организация обновляется после сохранения. */
export const getOrganizationUrl = (id: number) =>
  ApiRoutes.GET_ORGANIZATION.replace(":id", String(id));

export const useOrganizations = () =>
  useGetQuery<typeof LIST_PARAMS, unknown, IOrganizationList>({
    url: ApiRoutes.GET_ORGANIZATIONS,
    params: LIST_PARAMS,
    options: { staleTime: STALE_TIME, select: toOrganizationList },
  });

/** Одна организация целиком: в строке списка сервер может отдать не все поля. */
export const useOrganization = (id: number | null, staleTime = STALE_TIME) =>
  useGetQuery<Record<string, never>, unknown, IOrganization | null>({
    url: id === null ? undefined : getOrganizationUrl(id),
    options: { staleTime, select: toOrganization },
  });
