import { useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  acquireEcho,
  getUserChannelName,
  releaseEcho,
  tokenControl,
  type TEchoClient,
} from "@shared/lib";
import { REVERB_CONFIG } from "@shared/config";
import type {
  IChatMessageDeletedEvent,
  IChatMessageEvent,
  IChatMessageMovedEvent,
  IChatPresenceEvent,
  IChatTopicDeletedEvent,
  IChatTopicEvent,
} from "../model";
import { markMessageDeletedInCache } from "./chatMessageCache";
import { chatUrls } from "./chatUrls";
import {
  chatScreenRealtime,
  EVENTS,
  getConnection,
  type TEventBinding,
  type TPusherConnection,
} from "./chatRealtimeEvents";
import { useTypingIndicator } from "./useTypingIndicator";
import {
  applyMessageMoved,
  applyTopicDeleted,
  invalidateFeeds,
  invalidateTopics,
  parseEventTopicId,
} from "./topics";

// ─── Realtime-слой чата ──────────────────────────────────────────────────────
// События Reverb дают мгновенный UI, но источником истины остаётся REST: почти
// каждый обработчик просто инвалидирует нужный запрос. Исключение — «печатает»:
// у него нет своей ручки, состояние живёт только в памяти вкладки.

interface IRealtimeOptions {
  currentUserId: number | null;
  organizationId: number | null;
  conversationId: number | null;
  /** Чужое сообщение в открытой беседе: отмечаем доставку и прочтение. */
  onIncomingMessage: (event: IChatMessageEvent) => void;
}

/** Общая ссылка на «никто не печатает»: новый массив перерисовывал бы ленту. */
const NOBODY_TYPING: number[] = [];

export const useChatRealtime = ({
  currentUserId,
  organizationId,
  conversationId,
  onIncomingMessage,
}: IRealtimeOptions) => {
  const queryClient = useQueryClient();
  const { typing, handleTyping } = useTypingIndicator(currentUserId);
  const token = tokenControl.get();

  const invalidate = useCallback(
    (keys: string[]) => {
      keys.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      );
    },
    [queryClient],
  );

  useEffect(() => {
    if (!REVERB_CONFIG.isEnabled || !currentUserId || !token) return;

    const channels: string[] = [getUserChannelName(currentUserId)];
    if (conversationId) channels.push(`chat.conversation.${conversationId}`);
    if (organizationId) channels.push(`organization.${organizationId}`);

    const listKeys = [chatUrls.conversations, chatUrls.counters];
    const messageKeys = conversationId
      ? [...listKeys, chatUrls.messages(conversationId)]
      : listKeys;

    // Канал `user.{id}` общий с уведомлениями, поэтому при размонтировании чата
    // с него снимаются только свои обработчики: `leave` отписал бы и соседа.
    const userChannel = getUserChannelName(currentUserId);

    const handleTopicChanged = (event?: IChatTopicEvent) => {
      const id =
        event?.conversation_id ?? event?.topic?.conversation_id ?? conversationId;
      if (id) invalidateTopics(queryClient, id);
    };

    const handlers: TEventBinding[] = [
      [
        EVENTS.messageCreated,
        (event: IChatMessageEvent) => {
          invalidate(listKeys);
          const eventConversationId = event?.conversation_id ?? conversationId;
          if (eventConversationId) {
            const topicId = parseEventTopicId(event);
            invalidateFeeds(
              queryClient,
              eventConversationId,
              topicId === undefined ? undefined : [topicId],
            );
          }
          if (event?.conversation_id === conversationId) onIncomingMessage(event);
        },
      ],
      [
        // Событие приходит и в канал беседы, и в приватный канал автора запроса,
        // поэтому обработчик идемпотентен: повторное применение ничего не меняет.
        EVENTS.messageDeleted,
        (event: IChatMessageDeletedEvent) => {
          markMessageDeletedInCache(queryClient, {
            conversationId: event?.conversation_id,
            messageId: event?.message_id,
            scope: event?.scope ?? "everyone",
          });
          invalidate(messageKeys);
        },
      ],
      [EVENTS.topicCreated, handleTopicChanged],
      [EVENTS.topicUpdated, handleTopicChanged],
      [
        EVENTS.topicDeleted,
        (event: IChatTopicDeletedEvent) => applyTopicDeleted(queryClient, event),
      ],
      [
        EVENTS.messageMoved,
        (event: IChatMessageMovedEvent) => applyMessageMoved(queryClient, event),
      ],
      [EVENTS.messagePinned, () => invalidate(messageKeys)],
      [EVENTS.reactionUpdated, () => invalidate(messageKeys)],
      [EVENTS.readUpdated, () => invalidate(messageKeys)],
      [EVENTS.deliveredUpdated, () => invalidate(messageKeys)],
      [EVENTS.membersUpdated, () => invalidate(messageKeys)],
      [EVENTS.conversationCreated, () => invalidate(listKeys)],
      [EVENTS.conversationUpdated, () => invalidate(listKeys)],
      [EVENTS.typingUpdated, handleTyping],
      [
        EVENTS.presenceUpdated,
        (event: IChatPresenceEvent) => {
          if (event?.user_id === currentUserId) return;
          invalidate([chatUrls.conversations, chatUrls.users]);
        },
      ],
    ];

    let echo: TEchoClient | null = null;
    let connection: TPusherConnection | null = null;
    let isCancelled = false;
    let isScreenEntered = false;

    // После разрыва связи события за время простоя потеряны: перечитываем всё,
    // что видно на экране, — так требует контракт бэкенда.
    const handleReconnect = () => {
      invalidate(messageKeys);
      if (conversationId) invalidateTopics(queryClient, conversationId);
    };

    acquireEcho(token)
      .then((instance) => {
        if (!instance || isCancelled) return;
        echo = instance;

        channels.forEach((channelName) => {
          const channel = instance.private(channelName);
          handlers.forEach(([event, handler]) => channel.listen(event, handler));
          channel.error((error: unknown) => {
            console.error("Чат: ошибка подписки на канал", channelName, error);
          });
        });

        connection = getConnection(instance);
        connection?.bind("connected", handleReconnect);

        chatScreenRealtime.enter();
        isScreenEntered = true;
      })
      .catch((error: unknown) => {
        console.error("Чат: не удалось подключиться к Reverb", error);
      });

    return () => {
      isCancelled = true;
      connection?.unbind("connected", handleReconnect);
      if (isScreenEntered) chatScreenRealtime.leave();

      const instance = echo;
      if (instance) {
        channels.forEach((channelName) => {
          if (channelName === userChannel) {
            const channel = instance.private(channelName);
            handlers.forEach(([event, handler]) =>
              channel.stopListening(event, handler),
            );
            return;
          }
          instance.leave(channelName);
        });
      }

      echo = null;
      releaseEcho();
    };
  }, [
    token,
    currentUserId,
    organizationId,
    conversationId,
    queryClient,
    invalidate,
    handleTyping,
    onIncomingMessage,
  ]);

  return {
    typingUserIds:
      typing.conversationId === conversationId ? typing.userIds : NOBODY_TYPING,
  };
};
