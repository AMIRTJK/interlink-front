import type { TEchoClient } from "@shared/lib";

// Ведущая точка в имени события означает broadcastAs без namespace.
export const EVENTS = {
  conversationCreated: ".chat.conversation.created",
  conversationUpdated: ".chat.conversation.updated",
  membersUpdated: ".chat.members.updated",
  messageCreated: ".chat.message.created",
  messageDeleted: ".chat.message.deleted",
  messageMoved: ".chat.message.moved",
  topicCreated: ".chat.topic.created",
  topicUpdated: ".chat.topic.updated",
  topicDeleted: ".chat.topic.deleted",
  messagePinned: ".chat.message.pinned",
  reactionUpdated: ".chat.reaction.updated",
  readUpdated: ".chat.read.updated",
  deliveredUpdated: ".chat.delivered.updated",
  typingUpdated: ".chat.typing.updated",
  presenceUpdated: ".chat.presence.updated",
} as const;

// Пока открыт экран чата, useChatRealtime сам инвалидирует список бесед и
// счётчики по тем же событиям канала user.{id}. Глобальный слушатель в это время
// не дублирует эти запросы: два invalidate подряд отправляют два запроса.
let activeChatScreens = 0;

export const chatScreenRealtime = {
  enter: () => {
    activeChatScreens += 1;
  },
  leave: () => {
    activeChatScreens = Math.max(0, activeChatScreens - 1);
  },
  isActive: () => activeChatScreens > 0,
};

/** Пара «имя события Reverb → обработчик»: их вешаем и снимаем одинаково. */
export type TEventBinding = [event: string, handler: (payload: never) => void];

export type TPusherConnection = {
  bind: (event: string, handler: () => void) => void;
  unbind: (event: string, handler: () => void) => void;
};

export const getConnection = (echo: TEchoClient): TPusherConnection | null => {
  const connector = (
    echo as unknown as {
      connector?: { pusher?: { connection?: TPusherConnection } };
    }
  ).connector;
  return connector?.pusher?.connection ?? null;
};
