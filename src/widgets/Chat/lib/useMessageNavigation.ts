import { useCallback, useEffect, useMemo, useRef } from "react";
import type { Message } from "../model";
import type { useChatUiState } from "./useChatUiState";

/** Переходы к сообщению (цитата, закреп), возврат назад и перебор найденных. */
export const useMessageNavigation = (
  ui: ReturnType<typeof useChatUiState>,
  searchMatches: Message[],
  pinnedMessage: Message | undefined,
) => {
  const { messageRefs, scrollRef, searchMatchIndex, setSearchMatchIndex } = ui;
  const { setReturnToMessageId, setTargetHighlightedMessageId } = ui;

  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    },
    [],
  );

  const handleJumpToMessage = useCallback(
    (targetId: string | number, returnFromId?: string | number) => {
      const targetStr = String(targetId);
      const returnFromStr = returnFromId ? String(returnFromId) : null;

      // Всегда взводим возврат к сообщению и подсветку
      if (returnFromStr && returnFromStr !== targetStr) {
        setReturnToMessageId(returnFromStr);
      }
      setTargetHighlightedMessageId(targetStr);

      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
      highlightTimeoutRef.current = setTimeout(() => {
        setTargetHighlightedMessageId(null);
      }, 3000);

      // Ищем DOM узел во всех реестрах и селекторах
      const el =
        messageRefs.current[targetStr] ||
        messageRefs.current[Number(targetStr)] ||
        document.getElementById(`chat-msg-${targetStr}`) ||
        (scrollRef.current?.querySelector(`[data-msg-id="${targetStr}"]`) as HTMLDivElement | null);

      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    [messageRefs, scrollRef, setReturnToMessageId, setTargetHighlightedMessageId],
  );

  const handleReturnToMessage = useCallback(() => {
    const returnId = ui.returnToMessageId;
    if (!returnId) return;

    const returnStr = String(returnId);
    setTargetHighlightedMessageId(returnStr);
    setReturnToMessageId(null);

    if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    highlightTimeoutRef.current = setTimeout(() => {
      setTargetHighlightedMessageId(null);
    }, 2000);

    const el =
      messageRefs.current[returnStr] ||
      messageRefs.current[Number(returnStr)] ||
      document.getElementById(`chat-msg-${returnStr}`) ||
      (scrollRef.current?.querySelector(`[data-msg-id="${returnStr}"]`) as HTMLDivElement | null);

    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [messageRefs, scrollRef, ui.returnToMessageId, setReturnToMessageId, setTargetHighlightedMessageId]);

  const handleSearchPrev = () =>
    setSearchMatchIndex(
      (i) => (i - 1 + searchMatches.length) % Math.max(searchMatches.length, 1),
    );

  const handleSearchNext = () =>
    setSearchMatchIndex((i) => (i + 1) % Math.max(searchMatches.length, 1));

  const handleJumpToPinned = () => {
    if (!pinnedMessage) return;
    handleJumpToMessage(pinnedMessage.id);
  };

  // Проверка идёт по каждому сообщению ленты, поэтому набор, а не перебор списка.
  const matchedIds = useMemo(
    () => new Set(searchMatches.map((message) => message.id)),
    [searchMatches],
  );
  const currentMatchId = searchMatches[searchMatchIndex]?.id;

  const isHighlighted = useCallback(
    (msgId: string) => matchedIds.has(msgId),
    [matchedIds],
  );

  const isCurrentMatch = useCallback(
    (msgId: string) => currentMatchId === msgId,
    [currentMatchId],
  );

  return {
    handleJumpToMessage,
    handleReturnToMessage,
    handleSearchPrev,
    handleSearchNext,
    handleJumpToPinned,
    isHighlighted,
    isCurrentMatch,
  };
};
