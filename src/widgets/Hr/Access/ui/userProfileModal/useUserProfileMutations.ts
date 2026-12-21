import { ApiRoutes } from "@shared/api";
import { useMutationQuery } from "@shared/lib";

export function useUserProfileMutations(userId: number, userPermsUrl: string) {


  const updateRolesM = useMutationQuery({
    url: ApiRoutes.SET_USER_ROLES,
    method: "POST",
    messages: {
      success: "Роли успешно сохранены",
      invalidate: [
        ApiRoutes.GET_USERS,
        `${ApiRoutes.FETCH_USER_BY_ID}${userId}`,
      ],
    },
  });

  const updateDirectM = useMutationQuery({
    url: () => ApiRoutes.UPDATE_USER_DIRECT_PERMISSIONS.replace(":id", String(userId)),
    method: "PUT",
    messages: {
      success: "Прямые права сохранены",
      invalidate: [
        ApiRoutes.GET_USERS,
        userPermsUrl,
        `${ApiRoutes.FETCH_USER_BY_ID}${userId}`,
      ],
    },
  });

  const updateDeniedM = useMutationQuery({
    url: () => ApiRoutes.UPDATE_USER_DENIED_PERMISSIONS.replace(":id", String(userId)),
    method: "PUT",
    messages: {
      success: "Персональные ограничения сохранены",
      invalidate: [
        ApiRoutes.GET_USERS,
        userPermsUrl,
        `${ApiRoutes.FETCH_USER_BY_ID}${userId}`,
      ],
    },
  });

  const updateStatusM = useMutationQuery({
    url: () => ApiRoutes.UPDATE_USER.replace(":id", String(userId)),
    method: "PUT",
    messages: {
      success: "Статус сотруника обновлен",
      invalidate: [
        ApiRoutes.GET_USERS,
        `${ApiRoutes.FETCH_USER_BY_ID}${userId}`,
      ],
    },
  });

  return { updateRolesM, updateDirectM, updateDeniedM, updateStatusM };
}
