import { useState, useEffect } from "react";
import { ApiRoutes, _axios } from "@shared/api";

/** Число пользователей у каждой роли: по одному лёгкому запросу (per_page: 1) на роль, берётся total. */
export function useRoleUserCounts(rolesList: { name: string }[]) {
  const [roleUserCounts, setRoleUserCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (rolesList.length === 0) return;
    let cancelled = false;

    Promise.all(
      rolesList.map((r) =>
        _axios
          .get(ApiRoutes.GET_USERS, { params: { role: r.name, per_page: 1 } })
          .then((res) => {
            const body = res.data;
            const total = body?.data?.total ?? body?.total ?? 0;
            return [r.name, total] as const;
          })
          .catch(() => [r.name, 0] as const),
      ),
    ).then((results) => {
      if (!cancelled) {
        setRoleUserCounts(Object.fromEntries(results));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [rolesList]);

  return roleUserCounts;
}
