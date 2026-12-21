import { useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";

export function useUserProfileMutations(userId: string, userPermsUrl: string) {
  const setUserRolesM = useMutationQuery({
    url: () => ApiRoutes.SET_USER_ROLES,
    method: "POST",
    messages: {
      suppressSuccessToast: true,
      invalidate: [ApiRoutes.GET_USERS],
    },
  });

  const updateDirectM = useMutationQuery({
    url: () => ApiRoutes.UPDATE_USER_DIRECT_PERMISSIONS.replace(":id", userId),
    method: "PUT",
    messages: {
      suppressSuccessToast: true,
      invalidate: [ApiRoutes.GET_USERS, userPermsUrl],
    },
  });

  const updateDeniedM = useMutationQuery({
    url: () => ApiRoutes.UPDATE_USER_DENIED_PERMISSIONS.replace(":id", userId),
    method: "PUT",
    messages: {
      suppressSuccessToast: true,
      invalidate: [ApiRoutes.GET_USERS, userPermsUrl],
    },
  });

  const updateStatusM = useMutationQuery({
    url: () => ApiRoutes.UPDATE_USER.replace(":id", userId),
    method: "PUT",
    messages: {
      suppressSuccessToast: true,
      invalidate: [ApiRoutes.GET_USERS],
    },
  });

  return { setUserRolesM, updateDirectM, updateDeniedM, updateStatusM };
}
