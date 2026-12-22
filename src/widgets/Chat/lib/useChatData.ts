import { useCallback, useEffect, useMemo } from "react";
import { tokenControl, useCurrentUser, type ICurrentUserPermissions } from "@shared/lib";
import {
  useChatConversation,
  useChatConversations,
  useChatCounters,
  useChatMessages,
  useChatSignals,
  useChatThread,
  useConversationActions,
  useMessageActions,
} from "../api";
import { isMessageInTopic, parseTopicId } from "../api/topics";
import type { Contact, Message } from "../model";
import {
  getUserAvatarSource,
  mapConversation,
  mapMessage,
  normalizeMembers,
  resolveMedia,
  type IChatLabels,
  type IMapContext,
} from "./chatMappers";
import { collectMediaSources } from "./chatAvatarSources";
import { useAuthorizedMedia } from "./useAuthorizedMedia";
import { useConversationTopics } from "./useConversationTopics";
import { sortFavoritesFirst } from "./favoriteContacts";
import {
  readLastActiveConversationId,
  useActiveConversationId,
} from "./useActiveConversationId";
import { useOptimisticMessages } from "./useOptimisticMessages";
import { useConversationRealtime } from "./useConversationRealtime";

// ─── Владелец серверных данных чата ──────────────────────────────────────────
// Собирает беседы, ленту сообщений и действия над ними, приводит ответы к
// доменным типам UI и подключает realtime. Компоненты получают уже готовые
// Contact/Message и не знают ни про курсоры, ни про формат бэкенда.

interface IChatDataOptions {
  /** Чат виден пользователю: закрытая модалка ничего не грузит. */
  isEnabled: boolean;
  /** Строка поиска бесед (приходит с debounce). */
  search: string;
  labels: IChatLabels;
  /** Открытый тред — id родительского сообщения. */
  threadMessageId: number | null;
}

const toId = (value: string | null) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

export const useChatData = ({
  isEnabled,
  search,
  labels,
  threadMessageId,
}: IChatDataOptions) => {
  const { user } = useCurrentUser();
  const storedUserId = Number(tokenControl.getUserId());
  const currentUserId =
    storedUserId > 0 ? storedUserId : (user?.id ?? null);
  // organization_id нужен для канала присутствия и приходит тем же auth/me.
  const organizationId =
    (user as (ICurrentUserPermissions & { organization_id?: number }) | undefined)
      ?.organization_id ?? null;

  const [activeConversationId, setActiveConversationId] = useActiveConversationId();

  const { conversations, isLoading: isLoadingChats, isError: isChatsError } =
    useChatConversations(search, isEnabled);

  // Восстанавливаем последний открытый чат, либо открываем первый из списка.
  // Если сохранённый чат больше не существует, переключаемся на первую доступную беседу.
  useEffect(() => {
    const [firstConversation] = conversations;
    if (!firstConversation) return;
    if (activeConversationId) {
      const exists = conversations.some((c) => c.id === activeConversationId);
      if (exists) return;
    }
    const savedId = readLastActiveConversationId();
    const savedExists = savedId
      ? conversations.some((c) => c.id === savedId)
      : false;
    setActiveConversationId(savedExists ? savedId : firstConversation.id);
  }, [activeConversationId, conversations, setActiveConversationId]);

  const counters = useChatCounters(isEnabled);
  const { conversation: activeDetails } = useChatConversation(
    isEnabled ? activeConversationId : null,
  );

  const topics = useConversationTopics(isEnabled ? activeConversationId : null);
  const { activeTopicId } = topics;

  const {
    messages: feedMessages,
    isLoading: isLoadingMessages,
    isError: isMessagesError,
    hasOlder,
    isLoadingOlder,
    loadOlder,
  } = useChatMessages(isEnabled ? activeConversationId : null, activeTopicId);

  const rawMessages = useMemo(
    () =>
      feedMessages.filter((message) =>
        isMessageInTopic(parseTopicId(message.topic_id), activeTopicId),
      ),
    [feedMessages, activeTopicId],
  );

  const { threadMessages: rawThread, isLoading: isLoadingThread } =
    useChatThread(threadMessageId);

  // Состав беседы приводим к плоскому виду один раз: дальше и аватары, и
  // «печатает…», и панель участников работают с полями пользователя напрямую.
  const activeMembers = useMemo(
    () => normalizeMembers(activeDetails?.members),
    [activeDetails],
  );

  // Аватары и превью — приватные файлы, их надо забрать с токеном до отрисовки.
  const mediaSources = useMemo(
    () =>
      collectMediaSources(
        conversations,
        activeDetails,
        activeMembers,
        rawMessages,
        rawThread,
        currentUserId,
      ),
    [conversations, activeDetails, activeMembers, rawMessages, rawThread, currentUserId],
  );

  const media = useAuthorizedMedia(mediaSources);

  const mapContext = useMemo<IMapContext>(
    () => ({ currentUserId, media, labels }),
    [currentUserId, media, labels],
  );

  const contacts = useMemo<Contact[]>(
    () =>
      sortFavoritesFirst(
        conversations.map((conversation) =>
          mapConversation(conversation, mapContext),
        ),
      ),
    [conversations, mapContext],
  );

  const activeContact = useMemo<Contact | null>(() => {
    if (activeDetails) return mapConversation(activeDetails, mapContext);
    return contacts.find((c) => c.id === String(activeConversationId)) ?? null;
  }, [activeDetails, contacts, activeConversationId, mapContext]);

  const { messages, addOptimisticMessage, removeOptimisticMessage } =
    useOptimisticMessages({
      activeConversationId,
      activeTopicId,
      rawMessages,
      mapContext,
    });

  const currentUserAvatar = useMemo(
    () =>
      resolveMedia(
        getUserAvatarSource(user as Parameters<typeof getUserAvatarSource>[0]),
        mapContext,
        user?.full_name ?? labels.you,
      ),
    [user, mapContext, labels.you],
  );

  const threadMessages = useMemo<Message[]>(
    () =>
      rawThread
        .filter(
          (message) =>
            !message.is_deleted_for_everyone && !message.is_deleted_for_me,
        )
        .map((message) => mapMessage(message, mapContext)),
    [rawThread, mapContext],
  );

  const messageActions = useMessageActions(activeConversationId);
  const conversationActions = useConversationActions(activeConversationId);
  const { notifyTyping, stopTyping, markRead, markDelivered } =
    useChatSignals(activeConversationId);

  const { typingUserIds } = useConversationRealtime({
    currentUserId,
    organizationId,
    conversationId: isEnabled ? activeConversationId : null,
    activeTopicId,
    markDelivered,
    markRead,
  });

  // Открытие беседы или топика снимает непрочитанное — и на бэкенде, и в счётчиках.
  useEffect(() => {
    if (!isEnabled || !activeConversationId) return;
    markRead();
  }, [isEnabled, activeConversationId, activeTopicId, markRead]);

  const typingNames = useMemo(() => {
    if (!typingUserIds.length) return [];
    return typingUserIds.map(
      (id) => activeMembers.find((member) => member.id === id)?.full_name ?? "",
    );
  }, [typingUserIds, activeMembers]);

  const selectConversation = useCallback(
    (contactId: string) => {
      const id = toId(contactId);
      if (!id || id === activeConversationId) return;
      stopTyping();
      setActiveConversationId(id);
    },
    [activeConversationId, stopTyping, setActiveConversationId],
  );

  return {
    currentUserId,
    contacts,
    activeContact,
    activeConversationId,
    activeMembers,
    selectConversation,
    setActiveConversationId,
    topics,
    messages,
    addOptimisticMessage,
    removeOptimisticMessage,
    currentUserAvatar,
    labels,
    threadMessages,
    counters,
    isLoadingChats,
    isChatsError,
    isLoadingMessages,
    isMessagesError,
    isLoadingThread,
    hasOlder,
    isLoadingOlder,
    loadOlder,
    typingNames,
    notifyTyping,
    stopTyping,
    markRead,
    ...messageActions,
    ...conversationActions,
  };
};
