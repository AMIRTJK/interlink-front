import type { IAdminUser, TListResponse } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { useGetQuery } from "@shared/lib";

const USERS_PARAMS = { with_departments: 1, per_page: 1000 };
const STALE_TIME = 5 * 60 * 1000;
const NO_USERS: IAdminUser[] = [];

const toUsers = (response?: TListResponse<IAdminUser>): IAdminUser[] => {
  if (Array.isArray(response)) return response;
  const page = response?.data;
  return (Array.isArray(page) ? page : page?.data) ?? NO_USERS;
};

/**
 * Сотрудники для формы: руководители, подсказки должностей и поиск дубликатов.
 * Пока список не загружен или не загрузился — пустой: форме он не обязателен.
 */
export const useFormUsers = (isEnabled = true): IAdminUser[] => {
  const { data } = useGetQuery<typeof USERS_PARAMS, TListResponse<IAdminUser>>({
    url: ApiRoutes.GET_USERS,
    method: "GET",
    params: USERS_PARAMS,
    options: { enabled: isEnabled, staleTime: STALE_TIME },
  });
  return toUsers(data);
};
