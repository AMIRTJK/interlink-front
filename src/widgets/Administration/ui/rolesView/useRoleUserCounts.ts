import * as React from "react";
import { ApiRoutes, _axios } from "@shared/api";

/** Реальный счётчик «пользователей на роль» — total из GET_USERS?role=X&per_page=1 */
export function useRoleUserCounts(roleNames: string[]) {
  const [roleUserCounts, setRoleUserCounts] = React.useState<
    Record<string, number>
  >({});

  React.useEffect(() => {
    if (roleNames.length === 0) return;
    let cancelled = false;
    Promise.all(
      roleNames.map((name) =>
        _axios
          .get(ApiRoutes.GET_USERS, { params: { role: name, per_page: 1 } })
          .then((res) => {
            const body = res.data;
            const total = body?.data?.total ?? body?.total ?? 0;
            return [name, total] as const;
          })
          .catch(() => [name, 0] as const),
      ),
    ).then((results) => {
      if (!cancelled) setRoleUserCounts(Object.fromEntries(results));
    });
    return () => {
      cancelled = true;
    };
  }, [roleNames]);

  return roleUserCounts;
}
