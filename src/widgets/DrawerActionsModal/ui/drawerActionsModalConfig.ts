import { ApiRoutes } from "@shared/api";
import { TModalType, TModalConfig } from "./drawerActionsModalModel";

interface IUsersResponse {
  data?: { data: { id: unknown; full_name?: string }[] };
}

/** Настройки окна выбора (письмо, подписывающие, согласующие) по типу модалки. */
export const buildModalConfig = (
  activeModalType: TModalType | null,
  usersData: IUsersResponse | undefined,
): TModalConfig => {
  const transformUser = (items: any[]) =>
    items.map((item) => ({
      id: item.id,
      title: item.full_name || `${item.last_name} ${item.first_name}`,
      subtitle: item.position || "Сотрудник",
      tag: item.position || "Сотрудник",
    }));

  switch (activeModalType) {
    case "attach":
      return {
        title: "Прикрепить письмо",
        mode: "attach" as const,
        querySettings: {
          url: ApiRoutes.GET_INTERNAL_INCOMING_PICKER as string,
        },
        transformResponse: (items: any[]) =>
          items.map((item) => {
            const creator = usersData?.data?.data.find(
              (user: any) => user.id === item.creator_id,
            );
            return {
              id: item.id,
              title: item.subject || "Без темы",
              subtitle: creator?.full_name || "Не указано",
              reg_number: item.reg_number
                ? item.reg_number.replace(/^[A-Z]+/i, item.my_prefix || "IN")
                : "Не указано",
              date: item.sent_at,
              tag: "Входящее",
            };
          }),
        multiple: true,
      };
    case "signer":
      return {
        title: "Выбрать подписывающих",
        mode: "select" as const,
        querySettings: {
          url: ApiRoutes.GET_INTERNAL_RECIPIENTS_USERS as string,
        },
        transformResponse: transformUser,
        multiple: true,
      };
    case "approvers":
      return {
        title: "Выбрать согласующих",
        mode: "select" as const,
        querySettings: {
          url: ApiRoutes.GET_INTERNAL_RECIPIENTS_USERS as string,
        },
        transformResponse: transformUser,
        multiple: true,
      };
    default:
      return {
        title: "",
        mode: "select" as const,
        querySettings: { url: "" },
        multiple: false,
      };
  }
};
