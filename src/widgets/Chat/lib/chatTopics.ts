import type { ITopic, TTopicId } from "../api/topics";

/**
 * Какой топик показывать. Пока список не загружен, верим выбору; топик, которого
 * в загруженном списке уже нет (удалили здесь или у собеседника), — это «Общий».
 */
export const resolveActiveTopicId = (
  requestedId: TTopicId | undefined,
  topics: ITopic[],
  isLoaded: boolean,
): TTopicId => {
  if (requestedId === undefined || requestedId === null) return null;
  if (!isLoaded) return requestedId;
  return topics.some((topic) => topic.id === requestedId) ? requestedId : null;
};

/** Переносить можно только в открытый топик и не туда, где сообщение уже лежит. */
export const canMoveToTopic = (topic: ITopic, currentTopicId: TTopicId) =>
  topic.status === "open" && topic.id !== currentTopicId;
