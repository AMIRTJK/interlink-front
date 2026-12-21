import { useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";

/** Общая мутация назначения ролей пользователю в модуле администрирования. */
export function useSetUserRolesMutation() {
  return useMutationQuery({
    url: () => ApiRoutes.SET_USER_ROLES,
    method: "POST",
    messages: {
      suppressSuccessToast: true,
      invalidate: [ApiRoutes.GET_USERS],
    },
  });
}
