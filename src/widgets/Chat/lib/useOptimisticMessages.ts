import { useCallback, useEffect, useMemo, useState } from "react";
import { isMessageInTopic } from "../api/topics";
import type { IChatMessage, Message } from "../model";
import { mapMessage, type IMapContext } from "./chatMappers";
import { isOptimisticMatch } from "./optimisticMatch";

interface IOptimisticMessagesOptions {
  activeConversationId: number | null;
  activeTopicId: number | null;
  rawMessages: IChatMessage[];
  mapContext: IMapContext;
}

/**
 * Превью и запись оптимистичного сообщения показываются из локального blob-URL:
 * когда сообщение уходит из списка (пришло с сервера либо отправка не удалась),
 * ссылку освобождаем, иначе файл остаётся в памяти до перезагрузки страницы.
 * Повторный вызов безопасен — `revokeObjectURL` на освобождённой ссылке ничего
 * не делает.
 */
const revokeOptimisticPreviews = (msg: Message) => {
  const attachments = msg.attachments ?? (msg.attachment ? [msg.attachment] : []);
  attachments.forEach((attachment) => {
    [attachment.preview, attachment.url].forEach((value) => {
      if (value?.startsWith("blob:")) URL.revokeObjectURL(value);
    });
  });
};

/** Оптимистичные сообщения и лента, в которой они дожидаются серверных версий. */
export const useOptimisticMessages = ({
  activeConversationId,
  activeTopicId,
  rawMessages,
  mapContext,
}: IOptimisticMessagesOptions) => {
  const [optimisticMessages, setOptimisticMessages] = useState<Message[]>([]);

  useEffect(() => {
    setOptimisticMessages((prev) => {
      prev.forEach(revokeOptimisticPreviews);
      return prev.length ? [] : prev;
    });
  }, [activeConversationId]);

  // Оптимистичное сообщение помечаем верхней границей уже известной ленты:
  // сопоставление с сервером (`isOptimisticMatch`) должно смотреть только на то,
  // что придёт после отправки.
  const addOptimisticMessage = useCallback(
    (msg: Message) => {
      const knownMaxId = rawMessages.reduce(
        (max, message) => Math.max(max, Number(message.id) || 0),
        0,
      );
      setOptimisticMessages((prev) => [
        ...prev,
        { ...msg, optimisticAfterId: knownMaxId },
      ]);
    },
    [rawMessages],
  );

  const removeOptimisticMessage = useCallback((tempId: string) => {
    setOptimisticMessages((prev) => {
      const target = prev.find((m) => m.id === tempId);
      if (target) revokeOptimisticPreviews(target);
      return prev.filter((m) => m.id !== tempId);
    });
  }, []);

  // Оптимистичное сообщение живёт до своего появления в серверной ленте: как
  // только бэкенд его вернул, показываем серверную версию — с реальным статусом
  // вместо часов «отправляется».
  useEffect(() => {
    if (!optimisticMessages.length || !rawMessages.length) return;
    const serverMsgs = rawMessages
      .filter(
        (message) =>
          !message.is_deleted_for_everyone && !message.is_deleted_for_me,
      )
      .map((message) => mapMessage(message, mapContext));
    // Сравниваем только внутри топика: такой же текст в соседнем — другое сообщение.
    const settled = optimisticMessages.filter(
      (opt) =>
        isMessageInTopic(opt.topicId, activeTopicId) &&
        serverMsgs.some((s) => isOptimisticMatch(opt, s)),
    );
    if (!settled.length) return;
    settled.forEach(revokeOptimisticPreviews);
    setOptimisticMessages((prev) =>
      prev.filter((opt) => !settled.includes(opt)),
    );
  }, [rawMessages, mapContext, optimisticMessages, activeTopicId]);

  const messages = useMemo<Message[]>(() => {
    const serverMsgs = rawMessages
      .filter(
        (message) =>
          !message.is_deleted_for_everyone && !message.is_deleted_for_me,
      )
      .map((message) => mapMessage(message, mapContext));
    if (!optimisticMessages.length) return serverMsgs;

    const pendingOptimistic = optimisticMessages.filter(
      (opt) =>
        isMessageInTopic(opt.topicId, activeTopicId) &&
        !serverMsgs.some((s) => isOptimisticMatch(opt, s)),
    );

    return [...serverMsgs, ...pendingOptimistic];
  }, [rawMessages, mapContext, optimisticMessages, activeTopicId]);

  return { messages, addOptimisticMessage, removeOptimisticMessage };
};
