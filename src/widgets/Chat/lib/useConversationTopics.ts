import { useCallback, useState } from "react";
import { normalizeTopic, useChatTopics, type TTopicId, type TTopicStatus } from "../api/topics";
import { resolveActiveTopicId } from "./chatTopics";

// Топики открытой беседы для экрана: какой топик выбран и действия над ними.
// Выбранный топик определяет, какую ленту загружает useChatData.

export const useConversationTopics = (conversationId: number | null) => {
  const {
    topics,
    isLoaded,
    isLoading,
    isError,
    refetchTopics,
    createTopic,
    updateTopic,
    deleteTopic,
    moveMessage,
    isMutating,
  } = useChatTopics(conversationId);

  // Выбор топика помним для каждой беседы отдельно, пока открыт чат.
  const [activeByConversation, setActiveByConversation] = useState<Record<number, TTopicId>>({});
  const activeTopicId = resolveActiveTopicId(
    conversationId === null ? null : activeByConversation[conversationId],
    topics,
    isLoaded,
  );
  const activeTopic = topics.find((topic) => topic.id === activeTopicId) ?? null;

  const selectTopic = useCallback(
    (topicId: TTopicId) => {
      if (conversationId === null) return;
      setActiveByConversation((prev) => ({ ...prev, [conversationId]: topicId }));
    },
    [conversationId],
  );

  const handleCreateTopic = useCallback(
    (title: string) => {
      if (conversationId === null) return;
      createTopic(
        { conversationId, title },
        {
          onSuccess: (data: unknown) => {
            const topic = normalizeTopic(data);
            if (topic) selectTopic(topic.id);
          },
        },
      );
    },
    [conversationId, createTopic, selectTopic],
  );

  const handleRenameTopic = useCallback(
    (topicId: TTopicId, title: string) => {
      if (conversationId === null || topicId === null) return;
      updateTopic({ conversationId, topicId, title });
    },
    [conversationId, updateTopic],
  );

  const handleTopicStatus = useCallback(
    (topicId: TTopicId, status: TTopicStatus) => {
      if (conversationId === null || topicId === null) return;
      updateTopic({ conversationId, topicId, status });
    },
    [conversationId, updateTopic],
  );

  const handleDeleteTopic = useCallback(
    (topicId: TTopicId) => {
      if (conversationId === null || topicId === null) return;
      deleteTopic({ conversationId, topicId });
    },
    [conversationId, deleteTopic],
  );

  const handleMoveMessage = useCallback(
    (messageId: number, topicId: TTopicId) => {
      if (conversationId === null) return;
      moveMessage({ conversationId, messageId, fromTopicId: activeTopicId, topicId });
    },
    [conversationId, activeTopicId, moveMessage],
  );

  return {
    isEnabled: conversationId !== null,
    isLoading,
    isError,
    isMutating,
    refetchTopics,
    topics,
    activeTopicId,
    activeTopic,
    /** В закрытый топик нельзя ни писать, ни переносить. */
    isActiveClosed: activeTopic?.status === "closed",
    selectTopic,
    createTopic: handleCreateTopic,
    renameTopic: handleRenameTopic,
    setTopicStatus: handleTopicStatus,
    deleteTopic: handleDeleteTopic,
    moveMessage: handleMoveMessage,
  };
};

export type TConversationTopicsState = ReturnType<typeof useConversationTopics>;
