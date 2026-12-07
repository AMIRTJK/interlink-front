import { useCallback, useMemo } from "react";
import { useCurrentUser } from "@shared/lib";
import type { ICalendarEvent } from "@shared/lib/hooks/useCalendarEvents";
import { useEventResponse, type TEventRsvp } from "../api/useEventResponse";

/**
 * Ответ текущего пользователя на событие: берётся из `participants[].pivot.response`
 * того участника, чей id совпадает с id из `auth/me`.
 */
export const useEventRsvp = (event: ICalendarEvent | null) => {
  const { user } = useCurrentUser();
  const { mutate, isLoading, isSuccess, variables } = useEventResponse();

  const currentUserId = user?.id === undefined ? undefined : String(user.id);

  const participant = useMemo(
    () =>
      currentUserId
        ? (event?.participants || []).find((p) => p.id === currentUserId)
        : undefined,
    [event?.participants, currentUserId]
  );

  const isAuthor = !!currentUserId && event?.creatorId === currentUserId;

  // Пока список событий перезапрашивается после ответа, держим только что
  // отправленный ответ — иначе кнопки на мгновение снова станут активными.
  const justSent =
    isSuccess && event && variables?.eventId === event.id
      ? variables.response
      : null;

  const rsvpStatus: TEventRsvp | null =
    participant?.response === "accepted" || participant?.response === "declined"
      ? participant.response
      : justSent;

  const submit = useCallback(
    (response: TEventRsvp) => {
      if (!event || isLoading || rsvpStatus) return;
      mutate({ eventId: event.id, response });
    },
    [event, isLoading, rsvpStatus, mutate]
  );

  return {
    rsvpStatus,
    // Автор, добавивший себя в участники, отвечает на событие как любой участник.
    canRespond: !!participant,
    canDelete: isAuthor,
    isSubmitting: isLoading,
    pendingResponse: isLoading ? variables?.response ?? null : null,
    submit,
  };
};
