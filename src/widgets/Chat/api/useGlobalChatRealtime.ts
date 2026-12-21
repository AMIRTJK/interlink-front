import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  acquireEcho,
  getUserChannelName,
  releaseEcho,
  tokenControl,
  type TEchoClient,
} from "@shared/lib";
import { REVERB_CONFIG } from "@shared/config";
import type { IChatTopicEvent } from "../model";
import { chatUrls } from "./chatUrls";
import { chatScreenRealtime, EVENTS } from "./chatRealtimeEvents";

const UPDATE_EVENTS = [
  EVENTS.messageCreated,
  EVENTS.messageDeleted,
  EVENTS.conversationCreated,
  EVENTS.conversationUpdated,
  EVENTS.readUpdated,
  EVENTS.deliveredUpdated,
] as const;

const TOPIC_EVENTS = [
  EVENTS.topicCreated,
  EVENTS.topicUpdated,
  EVENTS.topicDeleted,
  EVENTS.messageMoved,
] as const;

/**
 * Глобальный фоновый WebSocket-слушатель чата:
 * Работает всегда, пока пользователь авторизован в системе (даже при закрытом окне чата).
 * При получении событий о новых сообщениях или изменениях бесед мгновенно
 * инвалидирует кэш счётчиков (chatUrls.counters) и списка бесед (chatUrls.conversations),
 * благодаря чему плавающая кнопка и счётчики обновляются в реальном времени.
 */
export const useGlobalChatRealtime = (currentUserId: number | null) => {
  const queryClient = useQueryClient();
  const token = tokenControl.get();

  useEffect(() => {
    if (!REVERB_CONFIG.isEnabled || !currentUserId || !token) return;

    const userChannel = getUserChannelName(currentUserId);
    let echo: TEchoClient | null = null;
    let isCancelled = false;

    const handleUpdate = () => {
      if (chatScreenRealtime.isActive()) return;
      queryClient.invalidateQueries({ queryKey: [chatUrls.counters] });
      queryClient.invalidateQueries({ queryKey: [chatUrls.conversations] });
    };

    // Беседа может быть не открыта: помечаем её топики и ленты устаревшими, а
    // перечитает их экран при открытии. Открытую беседу ведёт useChatRealtime.
    const handleTopicEvent = (event?: IChatTopicEvent) => {
      if (chatScreenRealtime.isActive()) return;
      const id = event?.conversation_id ?? event?.topic?.conversation_id;
      if (!id) return;
      [chatUrls.topics(id), chatUrls.messages(id)].forEach((url) =>
        queryClient.invalidateQueries({ queryKey: [url], refetchType: "none" }),
      );
    };

    acquireEcho(token)
      .then((instance) => {
        if (!instance || isCancelled) return;
        echo = instance;

        const channel = instance.private(userChannel);
        UPDATE_EVENTS.forEach((event) => {
          channel.listen(event, handleUpdate);
        });
        TOPIC_EVENTS.forEach((event) => {
          channel.listen(event, handleTopicEvent);
        });
      })
      .catch((error: unknown) => {
        console.error("Глобальный чат: не удалось подключиться к Reverb", error);
      });

    return () => {
      isCancelled = true;
      if (echo) {
        const channel = echo.private(userChannel);
        UPDATE_EVENTS.forEach((event) => {
          channel.stopListening(event, handleUpdate);
        });
        TOPIC_EVENTS.forEach((event) => {
          channel.stopListening(event, handleTopicEvent);
        });
      }
      echo = null;
      releaseEcho();
    };
  }, [token, currentUserId, queryClient]);
};
