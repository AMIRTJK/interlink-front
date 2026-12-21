import { useCallback, useEffect, useRef } from "react";
import { useChatRealtime } from "../api";
import { isMessageInTopic, parseEventTopicId } from "../api/topics";
import type { IChatMessageEvent } from "../model";

interface IConversationRealtimeOptions {
  currentUserId: number | null;
  organizationId: number | null;
  conversationId: number | null;
  activeTopicId: number | null;
  markDelivered: (messageId: number) => void;
  markRead: () => void;
}

/** Realtime открытой беседы: доставка/прочтение входящих и «печатает…». */
export const useConversationRealtime = ({
  currentUserId,
  organizationId,
  conversationId,
  activeTopicId,
  markDelivered,
  markRead,
}: IConversationRealtimeOptions) => {
  // Через ref: смена топика не должна переподписывать каналы realtime.
  const activeTopicIdRef = useRef(activeTopicId);
  useEffect(() => {
    activeTopicIdRef.current = activeTopicId;
  }, [activeTopicId]);

  const handleIncomingMessage = useCallback(
    (event: IChatMessageEvent) => {
      const messageId = event.message?.id ?? event.message_id;
      if (messageId) markDelivered(messageId);
      // Прочитанным сразу считается только сообщение открытого топика: сообщение
      // соседнего топика человек ещё не видел.
      if (isMessageInTopic(parseEventTopicId(event), activeTopicIdRef.current)) {
        markRead();
      }
    },
    [markDelivered, markRead],
  );

  return useChatRealtime({
    currentUserId,
    organizationId,
    conversationId,
    onIncomingMessage: handleIncomingMessage,
  });
};
