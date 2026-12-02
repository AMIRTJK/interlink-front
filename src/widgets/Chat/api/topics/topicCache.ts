import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type {
  IChatCursorPage,
  IChatMessage,
  IChatMessageMovedEvent,
  IChatTopicDeletedEvent,
} from "../../model";
import { chatUrls } from "../chatUrls";
import type { ITopic, TTopicId } from "./model";
import { isFeedKey } from "./topicFeed";
import { parseTopicId } from "./topicsParser";

// Изменения кэша, общие для своих запросов и realtime-событий. Все идемпотентны:
// собственное действие возвращается ещё и событием.

type TFeed = InfiniteData<IChatCursorPage<IChatMessage>>;

export const setTopicsInCache = (
  queryClient: QueryClient,
  conversationId: number,
  update: (topics: ITopic[]) => ITopic[],
) =>
  queryClient.setQueriesData<ITopic[]>(
    { queryKey: [chatUrls.topics(conversationId)] },
    (topics) => topics && update(topics),
  );

export const invalidateTopics = (queryClient: QueryClient, conversationId: number) =>
  queryClient.invalidateQueries({ queryKey: [chatUrls.topics(conversationId)] });

/** Без topicIds — все ленты беседы. Перечитываются только открытые на экране. */
export const invalidateFeeds = (
  queryClient: QueryClient,
  conversationId: number,
  topicIds?: readonly TTopicId[],
) => {
  const url = chatUrls.messages(conversationId);
  queryClient.invalidateQueries({
    predicate: ({ queryKey }) => isFeedKey(queryKey, url, topicIds),
  });
};

export const applyTopicDeleted = (queryClient: QueryClient, event: IChatTopicDeletedEvent) => {
  const conversationId = event?.conversation_id;
  const topicId = parseTopicId(event?.topic_id);
  if (!conversationId || !topicId) return;

  const url = chatUrls.messages(conversationId);
  // Ленту удалённого топика выбрасываем: перечитывание вернуло бы ошибку.
  setTopicsInCache(queryClient, conversationId, (topics) =>
    topics.filter((topic) => topic.id !== topicId),
  );
  queryClient.removeQueries({
    predicate: ({ queryKey }) => isFeedKey(queryKey, url, [topicId]),
  });
  invalidateTopics(queryClient, conversationId);
  invalidateFeeds(queryClient, conversationId, [
    parseTopicId(event.destination_topic_id) ?? null,
  ]);
};

export const applyMessageMoved = (queryClient: QueryClient, event: IChatMessageMovedEvent) => {
  const conversationId = event?.conversation_id;
  if (!conversationId) return;

  const messageId = event.message_id;
  const fromTopicId = parseTopicId(event.from_topic_id);
  const toTopicId = parseTopicId(event.topic_id);
  const url = chatUrls.messages(conversationId);

  // Из прежней ленты убираем сразу: до ответа сервера сообщение не должно висеть
  // в чужом топике.
  if (fromTopicId !== undefined && fromTopicId !== toTopicId) {
    queryClient.setQueriesData<TFeed>(
      { predicate: ({ queryKey }) => isFeedKey(queryKey, url, [fromTopicId]) },
      (feed) =>
        feed && {
          ...feed,
          pages: feed.pages.map((page) => ({
            ...page,
            data: page.data.filter((message) => message.id !== messageId),
          })),
        },
    );
  }

  invalidateTopics(queryClient, conversationId);
  invalidateFeeds(
    queryClient,
    conversationId,
    fromTopicId === undefined || toTopicId === undefined ? undefined : [fromTopicId, toTopicId],
  );
  if (messageId && event.includes_thread !== false) {
    queryClient.invalidateQueries({ queryKey: [chatUrls.thread(messageId)] });
  }
};
