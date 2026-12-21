import { useCallback, useMemo, useState } from "react";
import { useDebouncedCallback } from "@shared/lib";
import { useChatUiState } from "./useChatUiState";
import { useCallState } from "./useCallState";
import { useChatData } from "./useChatData";
import { useChatComposer, toChatId } from "./useChatComposer";
import { useChatMessageHandlers } from "./useChatMessageHandlers";
import { useTopicMove } from "./useTopicMove";
import { useFeedEffects } from "./useFeedEffects";
import { useMessageNavigation } from "./useMessageNavigation";
import { useFeedScroll } from "./useFeedScroll";
import { useContactsWithThreadUnread } from "./useContactsWithThreadUnread";
import { ME, type IChatLabels } from "./chatMappers";
import { canDeleteForEveryone } from "./chatPermissions";


// Композиция чата: UI-состояние (useChatUiState) + серверные данные (useChatData)
// + обработчики, связывающие одно с другим. Разметку рисует ChatApp.

const SEARCH_DEBOUNCE_MS = 400;

export const useChatAppState = (
  onComposeStateChange?: (isOpen: boolean) => void,
  /** Чат виден пользователю: закрытая модалка не должна ничего грузить. */
  isActive = true,
) => {
  const ui = useChatUiState(onComposeStateChange);
  const call = useCallState();

  const [searchTerm, setSearchTerm] = useState("");
  const applySearch = useDebouncedCallback(
    ((value: string) => setSearchTerm(value)) as (...args: unknown[]) => void,
    SEARCH_DEBOUNCE_MS,
  );

  const { setSearchQuery } = ui;
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      applySearch(value);
    },
    [setSearchQuery, applySearch],
  );

  const labels = useMemo<IChatLabels>(
    () => ({
      deleted: ui.t.messageDeleted,
      deletedForMe: ui.t.youDeletedThis,
      attachment: ui.t.attachmentLabel,
      voiceMessage: ui.t.voiceMessage,
      you: ui.t.you,
    }),
    [ui.t],
  );

  const data = useChatData({
    isEnabled: isActive,
    search: searchTerm,
    labels,
    threadMessageId: toChatId(ui.openThreadMsgId),
  });

  // Лента — только сообщения выбранного топика.
  const { topics, messages } = data;
  const topicMove = useTopicMove(topics, messages);
  const composer = useChatComposer(ui, data);
  const handlers = useChatMessageHandlers(ui, data, messages);

  /* ===================== ПРОИЗВОДНЫЕ ОТ ЛЕНТЫ ===================== */

  const pinnedMessage = useMemo(
    () => messages.find((message) => message.pinned),
    [messages],
  );

  const searchMatches = useMemo(() => {
    const query = ui.msgSearchQuery.trim().toLowerCase();
    if (!query) return [];
    return messages.filter((message) =>
      message.text.toLowerCase().includes(query),
    );
  }, [messages, ui.msgSearchQuery]);

  const openThreadMsg = useMemo(
    () => messages.find((message) => message.id === ui.openThreadMsgId) ?? null,
    [messages, ui.openThreadMsgId],
  );

  const lastReceivedMessage = useMemo(
    () => [...messages].reverse().find((message) => message.senderId !== ME),
    [messages],
  );

  const deletingMsg = useMemo(
    () => messages.find((message) => message.id === ui.deletingMsgId) ?? null,
    [messages, ui.deletingMsgId],
  );

  const canDeleteDeletingMsgForEveryone = useMemo(
    () => canDeleteForEveryone(deletingMsg, data.activeContact),
    [deletingMsg, data.activeContact],
  );

  useFeedEffects(ui, data, messages, searchMatches);

  const {
    handleJumpToMessage,
    handleReturnToMessage,
    handleSearchPrev,
    handleSearchNext,
    handleJumpToPinned,
    isHighlighted,
    isCurrentMatch,
  } = useMessageNavigation(ui, searchMatches, pinnedMessage);

  const { selectConversation } = data;
  const { setShowPinnedBanner } = ui;
  const handleContactSwitch = useCallback(
    (contactId: string) => {
      selectConversation(contactId);
      setShowPinnedBanner(true);
    },
    [selectConversation, setShowPinnedBanner],
  );

  const { showScrollBottom, scrollToBottom, handleMessagesScroll } = useFeedScroll(ui, data);

  const { contacts, activeContact, totalUnread, markThreadSeen, getUnreadThreadCount } =
    useContactsWithThreadUnread(data);

  return {
    ...ui,
    ...call,
    ...data,
    ...composer,
    ...handlers,
    ...topicMove,
    contacts,
    activeContact,
    setSearchQuery: handleSearchChange,
    setInput: composer.handleInputChange,
    pinnedMessage,
    searchMatches,
    openThreadMsg,
    lastReceivedMessage,
    deletingMsg,
    canDeleteDeletingMsgForEveryone,
    totalUnread,
    markThreadSeen,
    getUnreadThreadCount,
    handleSearchPrev,
    handleSearchNext,
    handleJumpToPinned,
    handleContactSwitch,
    handleMessagesScroll,
    handleJumpToMessage,
    handleReturnToMessage,
    showScrollBottom,
    scrollToBottom,
    isHighlighted,
    isCurrentMatch,
  };
};

/**
 * Полное состояние чата: данные, UI-состояние и обработчики. Оболочки
 * оформлений получают его целиком и различаются только разметкой.
 */
export type TChatAppState = ReturnType<typeof useChatAppState>;
