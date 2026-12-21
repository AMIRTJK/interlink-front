import * as React from "react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { extractPermNames } from "../../lib/adapters";

export function useUserEffectivePerms(userId: string) {
  const userPermsUrl = ApiRoutes.GET_USER_PERMISSIONS.replace(":id", userId);
  const { data: userPermsData, isLoading: isUserPermsLoading } = useGetQuery({
    url: userPermsUrl,
    useToken: true,
    options: { enabled: !!userId, refetchOnWindowFocus: false, staleTime: 0 },
  });

  const effectivePerms = React.useMemo(() => {
    const raw = (userPermsData?.data || userPermsData) as
      | { effective_permissions?: unknown }
      | undefined;
    return new Set(extractPermNames(raw?.effective_permissions));
  }, [userPermsData]);

  return { userPermsUrl, userPermsData, isUserPermsLoading, effectivePerms };
}
