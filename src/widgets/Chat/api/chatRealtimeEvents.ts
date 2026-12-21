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
