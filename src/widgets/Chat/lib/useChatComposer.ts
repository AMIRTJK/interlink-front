import { useCallback } from "react";
import { toast } from "@shared/lib";
import { TOPIC_CLOSED_TEXT } from "../api/topics";
import type { MessageAttachment } from "../model";
import { formatFileSize } from "./chatFormat";
import { createClientUuid, toChatId } from "./chatIds";
import { createOptimisticMessage } from "./optimisticMessage";
import type { useChatData } from "./useChatData";
import type { useChatUiState } from "./useChatUiState";

// Отправка сообщений: текст, вложения, голосовое, отложенная отправка и ответы
// в треде. Всё уходит одной ручкой POST /conversations/{id}/messages.
// На фронтенде используется Optimistic UI — сообщение мгновенно появляется на экране
// и формы очищаются, не дожидаясь ответа от бэкенда (без задержки в 3 секунды).

type TChatUi = ReturnType<typeof useChatUiState>;
type TChatData = ReturnType<typeof useChatData>;

export { toChatId } from "./chatIds";

export const useChatComposer = (ui: TChatUi, data: TChatData) => {
  const {
    activeConversationId,
    sendMessage,
    notifyTyping,
    stopTyping,
    addOptimisticMessage,
    removeOptimisticMessage,
    currentUserAvatar,
    labels,
    topics: { activeTopicId, isActiveClosed },
  } = data;
  const {
    draftStore,
    pendingFiles,
    clearPendingFiles,
    replyingTo,
    setReplyingTo,
    setShowSchedulePicker,
    setIsRecording,
  } = ui;

  /** Поле ввода закрытого топика скрыто, но отправка доступна и из других мест. */
  const isBlocked = useCallback(() => {
    if (isActiveClosed) toast.error(TOPIC_CLOSED_TEXT);
    return isActiveClosed;
  }, [isActiveClosed]);

  const send = useCallback(
    (
      payload: Omit<Parameters<typeof sendMessage>[0], "clientUuid"> & {
        clientUuid?: string;
      },
      /** Оптимистичное сообщение этой отправки: при ошибке его нужно убрать,
          иначе на нём навсегда останутся часы «отправляется». */
      optimisticId?: string,
    ) => {
      stopTyping();
      sendMessage(
        {
          ...payload,
          topicId: activeTopicId,
          clientUuid: payload.clientUuid ?? createClientUuid(),
        },
        optimisticId
          ? { onError: () => removeOptimisticMessage(optimisticId) }
          : undefined,
      );
    },
    [sendMessage, stopTyping, removeOptimisticMessage, activeTopicId],
  );

  const handleSend = useCallback(() => {
    if (!activeConversationId) return;
    const body = draftStore.get().trim();
    const files = pendingFiles.map((file) => file.raw);
    if (!body && !files.length) return;
    if (isBlocked()) return;

    const clientUuid = createClientUuid();
    const tempId = `temp-${clientUuid}`;

    // Превью берём своей ссылкой на тот же файл: очередь вложений очищается
    // сразу после отправки и освобождает свои blob-URL, поэтому переданная из
    // неё ссылка умерла бы до первой отрисовки картинки.
    const optimisticAttachments: MessageAttachment[] = pendingFiles.map((pf, idx) => ({
      attachmentId: Date.now() + idx,
      name: pf.name,
      size: pf.size,
      type: pf.type,
      preview: pf.preview ? URL.createObjectURL(pf.raw) : undefined,
    }));

    const optimisticMsg = createOptimisticMessage({
      id: tempId,
      clientUuid,
      senderName: labels?.you || "Вы",
      senderAvatar: currentUserAvatar,
      text: body,
      attachments: optimisticAttachments,
      replyTo: replyingTo ?? undefined,
      topicId: activeTopicId,
    });

    // 1. Мгновенная отрисовка на фронтенде (0 ms!)
    addOptimisticMessage(optimisticMsg);

    // 2. Мгновенная очистка полей ввода (0 ms!)
    draftStore.set("");
    setReplyingTo(null);
    clearPendingFiles();

    // 3. Запрос к бэкенду отправляется параллельно в фоновом режиме
    send(
      {
        conversationId: activeConversationId,
        body: body || undefined,
        kind: files.length ? "attachment" : "text",
        files: files.length ? files : undefined,
        replyToId: toChatId(replyingTo?.id) ?? undefined,
        clientUuid,
      },
      tempId,
    );
  }, [
    activeConversationId,
    activeTopicId,
    isBlocked,
    draftStore,
    pendingFiles,
    clearPendingFiles,
    replyingTo,
    setReplyingTo,
    send,
    addOptimisticMessage,
    currentUserAvatar,
    labels,
  ]);

  const handleSchedule = useCallback(
    (_label: string, offsetMinutes: number) => {
      const body = draftStore.get().trim();
      if (!activeConversationId || !body || isBlocked()) return;

      send({
        conversationId: activeConversationId,
        body,
        scheduledAt: new Date(Date.now() + offsetMinutes * 60_000).toISOString(),
        replyToId: toChatId(replyingTo?.id) ?? undefined,
      });

      draftStore.set("");
      setReplyingTo(null);
      setShowSchedulePicker(false);
    },
    [
      activeConversationId,
      isBlocked,
      draftStore,
      replyingTo,
      setReplyingTo,
      setShowSchedulePicker,
      send,
    ],
  );

  const handleSendVoice = useCallback(
    (durationSeconds: number, audio: Blob) => {
      if (!activeConversationId || isBlocked()) return;

      const clientUuid = createClientUuid();
      const tempId = `temp-voice-${clientUuid}`;
      const previewUrl = URL.createObjectURL(audio);
      const voiceAttachment: MessageAttachment = {
        attachmentId: Date.now(),
        name: "Voice message",
        size: formatFileSize(audio.size),
        type: "voice",
        url: previewUrl,
        durationSeconds,
      };

      const optimisticMsg = createOptimisticMessage({
        id: tempId,
        clientUuid,
        senderName: labels?.you || "Вы",
        senderAvatar: currentUserAvatar,
        text: "",
        attachments: [voiceAttachment],
        topicId: activeTopicId,
      });

      addOptimisticMessage(optimisticMsg);
      setIsRecording(false);

      const file = new File([audio], `voice-${Date.now()}.webm`, {
        type: audio.type || "audio/webm",
      });

      send(
        {
          conversationId: activeConversationId,
          kind: "voice",
          files: [file],
          durations: [Math.max(1, Math.round(durationSeconds)) * 1000],
          clientUuid,
        },
        tempId,
      );
    },
    [
      activeConversationId,
      activeTopicId,
      isBlocked,
      send,
      addOptimisticMessage,
      currentUserAvatar,
      labels,
      setIsRecording,
    ],
  );

  const handleSendThread = useCallback(
    (parentMsgId: string, text: string) => {
      const threadParentId = toChatId(parentMsgId);
      if (!activeConversationId || !threadParentId || !text.trim()) return;
      if (isBlocked()) return;

      send({
        conversationId: activeConversationId,
        body: text.trim(),
        threadParentId,
      });
    },
    [activeConversationId, isBlocked, send],
  );

  // Индикатор «печатает…» у собеседника включает ввод и гасит пустое поле.
  const handleInputChange = useCallback(
    (value: string) => {
      draftStore.set(value);
      if (value) notifyTyping();
      else stopTyping();
    },
    [draftStore, notifyTyping, stopTyping],
  );

  return {
    handleSend,
    handleSchedule,
    handleSendVoice,
    handleSendThread,
    handleInputChange,
  };
};
