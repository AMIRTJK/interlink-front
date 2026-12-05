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
  const { mutate, isLoading, variables } = useEventResponse();

  const currentUserId = user?.id === undefined ? undefined : String(user.id);

  const participant = useMemo(
    () =>
      currentUserId
        ? (event?.participants || []).find((p) => p.id === currentUserId)
        : undefined,
    [event?.participants, currentUserId]
  );

  const isAuthor = !!currentUserId && event?.creatorId === currentUserId;

  const rsvpStatus: TEventRsvp | null =
    participant?.response === "accepted" || participant?.response === "declined"
      ? participant.response
      : null;

  const submit = useCallback(
    (response: TEventRsvp) => {
      if (!event || isLoading) return;
      mutate({ eventId: event.id, response });
    },
    [event, isLoading, mutate]
  );

  return {
    rsvpStatus,
    canRespond: !isAuthor && !!participant,
    canDelete: isAuthor,
    isSubmitting: isLoading,
    pendingResponse: isLoading ? variables?.response ?? null : null,
    submit,
  };
};
