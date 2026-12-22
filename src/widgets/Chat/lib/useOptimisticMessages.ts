import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isMessageInTopic } from "../api/topics";
import type { IChatMessage, Message } from "../model";
import type { IMapContext } from "./chatMappers";
import { mapMessageCached } from "./messageMapCache";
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
  const [prevConversationId, setPrevConversationId] = useState(
    activeConversationId,
  );
  const activeOptimisticRef = useRef<Message[]>([]);

  if (prevConversationId !== activeConversationId) {
    setPrevConversationId(activeConversationId);
    if (optimisticMessages.length) {
      setOptimisticMessages([]);
    }
  }

  const serverMsgs = useMemo<Message[]>(
    () =>
      rawMessages
        .filter(
          (message) =>
            !message.is_deleted_for_everyone && !message.is_deleted_for_me,
        )
        .map((message) => mapMessageCached(message, mapContext)),
    [rawMessages, mapContext],
  );

  // Оптимистичное сообщение живёт до своего появления в серверной ленте: как
  // только бэкенд его вернул, показываем серверную версию — с реальным статусом
  // вместо часов «отправляется». Сравниваем только внутри топика: такой же текст
  // в соседнем — другое сообщение.
  const hasSettled =
    optimisticMessages.length > 0 &&
    serverMsgs.length > 0 &&
    optimisticMessages.some(
      (opt) =>
        isMessageInTopic(opt.topicId, activeTopicId) &&
        serverMsgs.some((s) => isOptimisticMatch(opt, s)),
    );

  if (hasSettled) {
    setOptimisticMessages((prev) =>
      prev.filter(
        (opt) =>
          !(
            isMessageInTopic(opt.topicId, activeTopicId) &&
            serverMsgs.some((s) => isOptimisticMatch(opt, s))
          ),
      ),
    );
  }

  // Освобождаем blob-URL ушедших оптимистичных сообщений после коммита, чтобы
  // не дёргать побочные эффекты во время рендера.
  useEffect(() => {
    const currentSet = new Set(optimisticMessages);
    activeOptimisticRef.current.forEach((msg) => {
      if (!currentSet.has(msg)) {
        revokeOptimisticPreviews(msg);
      }
    });
    activeOptimisticRef.current = optimisticMessages;
  }, [optimisticMessages]);

  useEffect(
    () => () => {
      activeOptimisticRef.current.forEach(revokeOptimisticPreviews);
    },
    [],
  );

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
    setOptimisticMessages((prev) => prev.filter((m) => m.id !== tempId));
  }, []);

  const messages = useMemo<Message[]>(() => {
    if (!optimisticMessages.length) return serverMsgs;

    const pendingOptimistic = optimisticMessages.filter(
      (opt) =>
        isMessageInTopic(opt.topicId, activeTopicId) &&
        !serverMsgs.some((s) => isOptimisticMatch(opt, s)),
    );

    return [...serverMsgs, ...pendingOptimistic];
  }, [serverMsgs, optimisticMessages, activeTopicId]);

  return { messages, addOptimisticMessage, removeOptimisticMessage };
};
