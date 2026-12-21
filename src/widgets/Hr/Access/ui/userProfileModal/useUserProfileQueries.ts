import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";

export function useUserProfileQueries(userId: number) {
  const { data: detailData, isLoading: isDetailLoading } = useGetQuery({
    url: `${ApiRoutes.FETCH_USER_BY_ID}${userId}`,
    useToken: true,
    options: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  });

  const { data: allPermsData, isLoading: isPermsLoading } = useGetQuery({
    url: ApiRoutes.FETCH_PERMISSIONS,
    useToken: true,
    options: {
      refetchOnWindowFocus: false,
      staleTime: 30 * 60 * 1000,
    },
  });

  const userPermsUrl = ApiRoutes.GET_USER_PERMISSIONS.replace(
    ":id",
    String(userId),
  );

  const { data: userPermsData, isLoading: isUserPermsLoading } = useGetQuery({
    url: userPermsUrl,
    useToken: true,
    options: {
      refetchOnWindowFocus: false,
      staleTime: 0,
    },
  });

  const isLoading = isDetailLoading || isPermsLoading || isUserPermsLoading;

  return { detailData, allPermsData, userPermsData, userPermsUrl, isLoading };
}
