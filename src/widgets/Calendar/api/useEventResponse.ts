import { ApiRoutes } from "@shared/api";
import { useMutationQuery } from "@shared/lib";

/** Значения, которые принимает `PATCH /events/{id}/response`. */
export type TEventRsvp = "accepted" | "declined";

export interface IEventResponseVars {
  eventId: string;
  response: TEventRsvp;
}

/**
 * PATCH /events/{id}/response — ответ текущего участника на событие.
 * Общий статус события не меняется, ответ можно переотправить.
 */
export const useEventResponse = () =>
  useMutationQuery<IEventResponseVars>({
    url: (vars) => ApiRoutes.EVENT_RESPONSE.replace(":id", vars.eventId),
    method: "PATCH",
    transformBody: (vars) => ({ response: vars.response }),
    messages: {
      success: "Ответ сохранён",
      error: "Не удалось сохранить ответ",
      invalidate: [ApiRoutes.GET_EVENTS, ApiRoutes.PERSONAL_ANALYTICS],
    },
  });
