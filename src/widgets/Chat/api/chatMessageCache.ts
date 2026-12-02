import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type {
  IChatCursorPage,
  IChatMessage,
  TChatDeleteScope,
} from "../model";
import { chatUrls } from "./chatUrls";

/** Лента беседы в кэше — курсорные страницы из useChatMessages. */
type TMessagesFeed = InfiniteData<IChatCursorPage<IChatMessage>>;

/**
 * Число ответов в тредах сообщений беседы по всем загруженным лентам: у каждого
 * топика лента своя, а сообщение могло побывать в двух.
 */
export const getCachedThreadCounts = (
  queryClient: QueryClient,
  conversationId: number,
) => {
  const counts = new Map<number, number>();
  queryClient
    .getQueriesData<TMessagesFeed>({
      queryKey: [chatUrls.messages(conversationId)],
    })
    .forEach(([, feed]) =>
      feed?.pages?.forEach((page) =>
        page.data.forEach((message) => {
          if (message.is_deleted_for_everyone || message.is_deleted_for_me) return;
          counts.set(
            message.id,
            Math.max(counts.get(message.id) ?? 0, message.thread_count ?? 0),
          );
        }),
      ),
    );
  return counts;
};

interface IDeletedTarget {
  conversationId: number;
  messageId: number;
  scope: TChatDeleteScope;
}

/**
 * Удаляет сообщение прямо из кэша ленты.
 *
 * Нужно и своему запросу, и событию `.chat.message.deleted` у остальных
 * участников: инвалидация идёт следом, но перечитывание занимает время, а
 * удалённое сообщение не должно оставаться на экране ни секунды.
 */
export const markMessageDeletedInCache = (
  queryClient: QueryClient,
  { conversationId, messageId }: IDeletedTarget,
) => {
  if (!conversationId || !messageId) return;

  queryClient.setQueriesData<TMessagesFeed>(
    { queryKey: [chatUrls.messages(conversationId)] },
    (feed) => {
      if (!feed) return feed;

      let isChanged = false;
      const pages = feed.pages.map((page) => {
        if (!page.data.some((message) => message.id === messageId)) return page;
        isChanged = true;
        return {
          ...page,
          data: page.data.filter((message) => message.id !== messageId),
        };
      });

      return isChanged ? { ...feed, pages } : feed;
    },
  );

  // Удалённое сообщение может быть ответом в треде: id родителя в событии не
  // приходит, поэтому перечитываем открытый тред целиком — он в кэше один.
  queryClient.invalidateQueries({
    predicate: (query) =>
      typeof query.queryKey[0] === "string" &&
      query.queryKey[0].endsWith("/thread"),
  });
};
