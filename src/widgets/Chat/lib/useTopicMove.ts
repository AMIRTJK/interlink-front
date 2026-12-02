import { useCallback, useState } from "react";
import type { Message } from "../model";
import type { TTopicId } from "../api/topics";
import type { TConversationTopicsState } from "./useConversationTopics";
import { toChatId } from "./useChatComposer";

/** Перенос сообщения в другой топик: какое сообщение переносим и само действие. */
export const useTopicMove = (topicsState: TConversationTopicsState, messages: Message[]) => {
  const [movingMsgId, setMovingMsgId] = useState<string | null>(null);
  // Сообщение удалили или перенесли с другого устройства — окно закроется само.
  const movingMsg = messages.find((message) => message.id === movingMsgId) ?? null;
  const { moveMessage, topics } = topicsState;

  const handleMoveSend = useCallback(
    (topicId: TTopicId) => {
      const messageId = toChatId(movingMsgId);
      setMovingMsgId(null);
      if (messageId) moveMessage(messageId, topicId);
    },
    [movingMsgId, moveMessage],
  );

  return {
    movingMsg,
    setMovingMsgId,
    handleMoveSend,
    /** Пока в беседе один «Общий», переносить некуда. */
    canMoveMessages: topics.length > 1,
  };
};
