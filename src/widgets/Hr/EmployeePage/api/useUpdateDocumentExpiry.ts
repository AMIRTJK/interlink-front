import { useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { toDay, type IEmployeeDocument } from "../documentModel";

type TUpdateDocumentRequest = Pick<
  IEmployeeDocument,
  | "organization_id"
  | "employee_id"
  | "type"
  | "title"
  | "status"
  | "issued_at"
  | "expires_at"
  | "number"
>;

/** Меняет срок действия документа; пустая строка снимает срок. */
export const useUpdateDocumentExpiry = (document: IEmployeeDocument) => {
  const { mutateAsync } = useMutationQuery<TUpdateDocumentRequest>({
    url: ApiRoutes.UPDATE_HR_DOCUMENT.replace(":id", String(document.id)),
    method: "PUT",
    messages: {
      success: "Срок действия сохранён",
      error: "Не удалось сохранить срок действия",
      invalidate: [ApiRoutes.GET_HR_DOCUMENTS],
    },
  });

  // PUT заменяет запись целиком: без остальных полей сервер мог бы их обнулить.
  return (expiresAt: string) =>
    mutateAsync({
      organization_id: document.organization_id,
      employee_id: document.employee_id,
      type: document.type,
      title: document.title,
      status: document.status,
      issued_at: toDay(document.issued_at) || document.issued_at,
      expires_at: expiresAt || null,
      ...(document.number ? { number: document.number } : {}),
    });
};
