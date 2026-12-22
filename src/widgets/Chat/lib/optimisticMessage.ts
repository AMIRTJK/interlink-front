import { ME, type Message, type MessageAttachment } from "../model";
import { formatMessageTime } from "./chatFormat";

interface IOptimisticMessageInput {
  id: string;
  clientUuid: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  attachments: MessageAttachment[];
  topicId: number | null;
  replyTo?: Message["replyTo"];
}

/**
 * Сообщение, которое видно сразу после отправки, до ответа бэкенда. Статус
 * «pending» у всех видов вложений один: иначе индикатор отправки на пузыре
 * противоречил бы данным сообщения.
 */
export const createOptimisticMessage = ({
  attachments,
  ...message
}: IOptimisticMessageInput): Message => {
  const createdAt = new Date().toISOString();

  return {
    ...message,
    senderId: ME,
    time: formatMessageTime(createdAt),
    createdAt,
    status: "pending",
    attachment: attachments[0],
    attachments: attachments.length ? attachments : undefined,
  };
};
