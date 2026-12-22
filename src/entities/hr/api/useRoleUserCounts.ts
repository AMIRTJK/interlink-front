import { useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { ApiRoutes, _axios } from "@shared/api";

const ROLE_COUNTS_STALE_TIME = 5 * 60 * 1000;

interface IUsersTotalResponse {
  total?: number;
  data?: { total?: number };
}

/**
 * Число пользователей у каждой роли: `total` из лёгкого запроса GET_USERS (per_page: 1).
 *
 * Ключ и форма ответа — как у `useGetQuery`, поэтому мутации, инвалидирующие
 * GET_USERS, обновляют и счётчики. Запросов всё ещё по одному на роль: убрать их
 * можно только полем со счётчиком в ответе GET_ROLES.
 */
export const useRoleUserCounts = (
  roleNames: string[],
): Record<string, number> => {
  const results = useQueries({
    queries: roleNames.map((role) => {
      const params = { role, per_page: 1 };
      return {
        queryKey: [ApiRoutes.GET_USERS, params, true],
        queryFn: async () => {
          const response = await _axios.get<IUsersTotalResponse>(
            ApiRoutes.GET_USERS,
            { params },
          );
          return response.data;
        },
        staleTime: ROLE_COUNTS_STALE_TIME,
        refetchOnWindowFocus: false,
      };
    }),
  });

  const isSettled = results.every((r) => r.isSuccess || r.isError);
  const serialized = JSON.stringify(
    roleNames.map((name, i) => [
      name,
      results[i]?.data?.data?.total ?? results[i]?.data?.total ?? 0,
    ]),
  );

  // Отдаём счётчики одним обновлением, когда ответили все роли: от этого объекта
  // зависят карточки ролей, а смена их ссылки сбрасывает открытую форму создания роли.
  const [snapshot, setSnapshot] = useState("[]");
  if (isSettled && snapshot !== serialized) setSnapshot(serialized);

  return useMemo(
    () => Object.fromEntries(JSON.parse(snapshot) as [string, number][]),
    [snapshot],
  );
};
