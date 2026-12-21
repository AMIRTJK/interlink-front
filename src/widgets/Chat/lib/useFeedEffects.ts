import { useEffect, useLayoutEffect, useRef } from "react";
import { ME } from "./chatMappers";
import type { Message } from "../model";
import type { useChatUiState } from "./useChatUiState";
import type { useChatData } from "./useChatData";

/**
 * Эффекты ленты: позиция прокрутки при смене беседы/догрузке/новом сообщении,
 * подскролл к найденному, сброс контекста при смене беседы и топика.
 */
export const useFeedEffects = (
  ui: ReturnType<typeof useChatUiState>,
  data: ReturnType<typeof useChatData>,
  messages: Message[],
  searchMatches: Message[],
) => {
  const { activeConversationId, topics } = data;
  const { activeTopicId, isActiveClosed } = topics;

  const { scrollRef, messageRefs, searchMatchIndex } = ui;

  const prevConversationIdRef = useRef<number | null>(null);
  const prevTopicIdRef = useRef(activeTopicId);
  const prevMessagesLengthRef = useRef<number>(0);
  const firstMessageIdRef = useRef<string | number | undefined>(undefined);
  const prevScrollHeightRef = useRef<number>(0);

  useLayoutEffect(() => {
    const node = scrollRef.current;
    if (!node) return;

    // Смена топика — это как открыть другую беседу: начинаем с последних сообщений.
    const isChatSwitched =
      activeConversationId !== prevConversationIdRef.current ||
      activeTopicId !== prevTopicIdRef.current;
    const currentFirstId = messages[0]?.id;
    const isPrepend =
      !isChatSwitched &&
      messages.length > prevMessagesLengthRef.current &&
      prevMessagesLengthRef.current > 0 &&
      currentFirstId !== firstMessageIdRef.current;

    if (isChatSwitched) {
      node.scrollTop = node.scrollHeight;
    } else if (isPrepend) {
      const deltaHeight = node.scrollHeight - prevScrollHeightRef.current;
      if (deltaHeight > 0) {
        node.scrollTop = node.scrollTop + deltaHeight;
      }
    } else if (messages.length > prevMessagesLengthRef.current) {
      const lastMsg = messages[messages.length - 1];
      const isFirstLoad = prevMessagesLengthRef.current === 0;
      const isNearBottom =
        node.scrollHeight - node.scrollTop - node.clientHeight < 180;
      if (lastMsg?.senderId === ME || isNearBottom || isFirstLoad) {
        node.scrollTop = node.scrollHeight;
      }
    }

    prevConversationIdRef.current = activeConversationId;
    prevTopicIdRef.current = activeTopicId;
    prevMessagesLengthRef.current = messages.length;
    firstMessageIdRef.current = currentFirstId;
    prevScrollHeightRef.current = node.scrollHeight;
  }, [messages, activeConversationId, activeTopicId, scrollRef]);

  useEffect(() => {
    if (!searchMatches.length || searchMatchIndex >= searchMatches.length) return;
    messageRefs.current[searchMatches[searchMatchIndex].id]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [searchMatchIndex, searchMatches, messageRefs]);

  const {
    setShowContactDrawer,
    setOpenThreadMsgId,
    setReturnToMessageId,
    setTargetHighlightedMessageId,
  } = ui;
  useEffect(() => {
    setShowContactDrawer(false);
    setOpenThreadMsgId(null);
    setReturnToMessageId(null);
    setTargetHighlightedMessageId(null);
  }, [
    activeConversationId,
    setShowContactDrawer,
    setOpenThreadMsgId,
    setReturnToMessageId,
    setTargetHighlightedMessageId,
  ]);

  // Цитата и открытая ветка принадлежат ленте прежнего топика.
  const { setReplyingTo, setIsRecording } = ui;
  useEffect(() => {
    setReplyingTo(null);
    setOpenThreadMsgId(null);
    setReturnToMessageId(null);
  }, [activeTopicId, setReplyingTo, setOpenThreadMsgId, setReturnToMessageId]);

  // Топик закрыли во время записи голосового: отправить её уже нельзя.
  useEffect(() => {
    if (isActiveClosed) setIsRecording(false);
  }, [isActiveClosed, setIsRecording]);
};
