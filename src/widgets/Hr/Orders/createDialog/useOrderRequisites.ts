import { useQueries, useQueryClient } from "@tanstack/react-query";
import { _axios } from "@shared/api";
import type { IEmployee } from "../../Employees/model";
import { toOrganization, toRequisiteValues } from "../../Settings/organization/lib";
import {
  EMPTY_HEAD,
  type IOrganization,
  type IOrganizationSettings,
} from "../../Settings/organization/model";
import type { TRequisiteValues } from "../../Settings/organization/requisitesContext";
import { getOrganizationUrl } from "../../Settings/organization/useOrganizations";

/** Дольше реквизиты не ждём: без сети запрос висел бы, а приказ можно создать и без них. */
const REQUISITES_TIMEOUT_MS = 4000;
const STALE_TIME = 5 * 60 * 1000;

type TOrganizations = Map<number, IOrganization | null>;
export type TGetRequisites = (organizationId: number | null) => TRequisiteValues;

/** Ключ и ответ те же, что у `useGetQuery` в `useOrganization`: кэш общий. */
const getOrganizationQuery = (id: number) => {
  const url = getOrganizationUrl(id);
  return {
    queryKey: [url, undefined, false],
    queryFn: async (): Promise<unknown> =>
      (await _axios<unknown>(url, { method: "GET", params: {} })).data,
    staleTime: STALE_TIME,
  };
};

const waitTimeout = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, REQUISITES_TIMEOUT_MS);
  });

/** Реквизиты и руководитель у каждого сотрудника — своей организации. */
export const useOrderRequisites = (
  employees: IEmployee[],
  { heads }: IOrganizationSettings,
) => {
  const queryClient = useQueryClient();
  const ids = [...new Set(employees.flatMap(({ organizationId }) => organizationId ?? []))];
  const results = useQueries({ queries: ids.map(getOrganizationQuery) });

  const createGetter =
    (organizations: TOrganizations): TGetRequisites =>
    (id) =>
      id === null
        ? toRequisiteValues(null, EMPTY_HEAD)
        : toRequisiteValues(organizations.get(id), heads[id] ?? EMPTY_HEAD);

  /** Отказ или молчание одной организации не задерживает остальные. */
  const load = async (): Promise<TGetRequisites> => {
    const organizations: TOrganizations = new Map();
    const requests = ids.map(async (id) => {
      // Идущий запрос не повторяется, свежий ответ берётся из кэша.
      const response = await queryClient.fetchQuery(getOrganizationQuery(id));
      organizations.set(id, toOrganization(response));
    });
    await Promise.race([Promise.allSettled(requests), waitTimeout()]);
    return createGetter(organizations);
  };

  return {
    load,
    /** По уже загруженному: для списка недостающих сведений. */
    getRequisites: createGetter(
      new Map(ids.map((id, position) => [id, toOrganization(results[position]?.data)])),
    ),
    isPending: results.some(({ isFetching, data }) => isFetching && data === undefined),
    isError: results.some(({ isError, data }) => isError && data === undefined),
  };
};
