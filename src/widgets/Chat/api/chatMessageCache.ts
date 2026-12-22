import {
  replaceEqualDeep,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import type {
  IChatCursorPage,
  IChatMessage,
  TChatDeleteScope,
} from "../model";
import { chatUrls } from "./chatUrls";

/** Лента беседы в кэше — курсорные страницы из useChatMessages. */
type TMessagesFeed = InfiniteData<IChatCursorPage<IChatMessage>>;

/**
 * Сохраняет ссылки на неизменившиеся сообщения при перечитывании ленты.
 *
 * Стандартное сравнение TanStack идёт по позиции в массиве, а новое сообщение
 * встаёт первым и сдвигает все остальные — каждое выглядело изменившимся, и
 * лента перерисовывалась целиком. Здесь сообщения сопоставляются по id.
 */
export const shareFeedMessages = (
  prev: TMessagesFeed | undefined,
  next: TMessagesFeed,
): TMessagesFeed => {
  if (!prev?.pages) return next;

  const known = new Map<number, IChatMessage>();
  prev.pages.forEach((page) =>
    page.data.forEach((message) => known.set(message.id, message)),
  );

  const pages = next.pages.map((page, pageIndex) => {
    const data = page.data.map((message) =>
      replaceEqualDeep(known.get(message.id), message),
    );
    const prevPage = prev.pages[pageIndex];
    const isSamePage =
      prevPage?.next_cursor === page.next_cursor &&
      prevPage?.data.length === data.length &&
      data.every((message, index) => message === prevPage.data[index]);
    return isSamePage ? prevPage : { ...page, data };
  });

  const isSameFeed =
    pages.length === prev.pages.length &&
    pages.every((page, index) => page === prev.pages[index]) &&
    next.pageParams.length === prev.pageParams.length &&
    next.pageParams.every((param, index) => param === prev.pageParams[index]);
  return isSameFeed ? prev : { ...next, pages };
};

/**
 * Число ответов в тредах по всем загруженным лентам указанных бесед: у каждого
 * топика лента своя, а сообщение могло побывать в двух. Кэш обходим один раз на
 * весь список бесед, а не заново для каждой.
 */
export const getCachedThreadCounts = (
  queryClient: QueryClient,
  conversationIds: number[],
) => {
  const idByUrl = new Map<unknown, number>(
    conversationIds.map((id) => [chatUrls.messages(id), id]),
  );
  const countsByConversation = new Map<number, Map<number, number>>();

  queryClient
    .getQueriesData<TMessagesFeed>({
      predicate: (query) => idByUrl.has(query.queryKey[0]),
    })
    .forEach(([queryKey, feed]) => {
      const conversationId = idByUrl.get(queryKey[0]);
      if (conversationId === undefined) return;
      const counts =
        countsByConversation.get(conversationId) ?? new Map<number, number>();
      countsByConversation.set(conversationId, counts);

      feed?.pages?.forEach((page) =>
        page.data.forEach((message) => {
          if (message.is_deleted_for_everyone || message.is_deleted_for_me) return;
          counts.set(
            message.id,
            Math.max(counts.get(message.id) ?? 0, message.thread_count ?? 0),
          );
        }),
      );
    });
  return countsByConversation;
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
