import type { IAdminUser } from "@entities/hr";
import { ApiRoutes } from "@shared/api";
import { tokenControl, useMutationQuery } from "@shared/lib";

/** Запросы формы: создание, изменение и распознавание паспорта. */
export const useEmployeeMutations = (employee?: IAdminUser | null) => {
  const currentUserId = tokenControl.getUserId();
  const isSelf = !!employee?.id && String(employee.id) === String(currentUserId);

  const createM = useMutationQuery<FormData>({
    url: ApiRoutes.CREATE_USER,
    method: "POST",
    messages: { success: "Сотрудник создан", invalidate: [ApiRoutes.GET_USERS] },
  });

  const updateM = useMutationQuery<FormData>({
    url: () => ApiRoutes.UPDATE_USER.replace(":id", String(employee?.id)),
    method: "POST",
    messages: {
      success: "Сотрудник обновлён",
      invalidate: isSelf
        ? [
            ApiRoutes.GET_USERS,
            ApiRoutes.AUTH_ME,
            `${ApiRoutes.FETCH_USER_BY_ID}${currentUserId}`,
          ]
        : [ApiRoutes.GET_USERS],
    },
  });

  const ocrM = useMutationQuery<FormData>({
    url: ApiRoutes.PASSPORT_OCR,
    method: "POST",
    messages: {
      suppressSuccessToast: true,
      error: "Не удалось загрузить фотографии паспорта",
    },
  });

  return { createM, updateM, ocrM };
};
