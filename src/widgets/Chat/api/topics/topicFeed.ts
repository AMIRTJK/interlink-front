import type { TTopicId } from "./model";

// Лента каждого топика лежит в кэше отдельно: [url, { per_page, topic_id? }, true].
// Без topic_id сервер отдаёт раздел «Общий».

interface IFeedParams {
  per_page: number;
  topic_id?: number;
}

export const buildFeedParams = (perPage: number, topicId: TTopicId): IFeedParams =>
  topicId === null ? { per_page: perPage } : { per_page: perPage, topic_id: topicId };

/** Относится ли ключ кэша к ленте одного из топиков; без списка — к любой ленте беседы. */
export const isFeedKey = (
  queryKey: readonly unknown[],
  messagesUrl: string,
  topicIds?: readonly TTopicId[],
): boolean => {
  if (queryKey[0] !== messagesUrl) return false;
  if (!topicIds) return true;
  const params = queryKey[1] as Partial<IFeedParams> | undefined;
  return topicIds.includes(params?.topic_id ?? null);
};

/**
 * Показывать ли сообщение в ленте топика. Если сервер не вернул topic_id,
 * доверяем запросу: ленту он уже отфильтровал.
 */
export const isMessageInTopic = (
  messageTopicId: TTopicId | undefined,
  activeTopicId: TTopicId,
): boolean => messageTopicId === undefined || messageTopicId === activeTopicId;
