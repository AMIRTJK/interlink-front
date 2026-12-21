import { useCallback, useRef } from "react";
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

  const handleJumpToMessage = useCallback(
    (targetId: string | number, returnFromId?: string | number) => {
      const targetStr = String(targetId);
      const returnFromStr = returnFromId ? String(returnFromId) : null;
      console.log("[handleJumpToMessage] EXECUTED", {
        targetId,
        returnFromId,
        targetStr,
        returnFromStr,
        messageRefsKeys: Object.keys(messageRefs.current),
      });

      // Всегда взводим возврат к сообщению и подсветку
      if (returnFromStr && returnFromStr !== targetStr) {
        console.log("[handleJumpToMessage] Setting returnToMessageId:", returnFromStr);
        setReturnToMessageId(returnFromStr);
      }
      console.log("[handleJumpToMessage] Setting targetHighlightedMessageId:", targetStr);
      setTargetHighlightedMessageId(targetStr);

      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
      highlightTimeoutRef.current = setTimeout(() => {
        console.log("[handleJumpToMessage] Clearing highlight for", targetStr);
        setTargetHighlightedMessageId(null);
      }, 3000);

      // Ищем DOM узел во всех реестрах и селекторах
      const el =
        messageRefs.current[targetStr] ||
        messageRefs.current[Number(targetStr)] ||
        document.getElementById(`chat-msg-${targetStr}`) ||
        (scrollRef.current?.querySelector(`[data-msg-id="${targetStr}"]`) as HTMLDivElement | null);

      console.log("[handleJumpToMessage] Found DOM element?", Boolean(el), el);

      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        console.warn("[handleJumpToMessage] Element NOT found in DOM for ID:", targetStr);
      }
    },
    [messageRefs, scrollRef, setReturnToMessageId, setTargetHighlightedMessageId],
  );

  const handleReturnToMessage = useCallback(() => {
    const returnId = ui.returnToMessageId;
    console.log("[handleReturnToMessage] EXECUTED, returnId:", returnId);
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

    console.log("[handleReturnToMessage] Found return DOM element?", Boolean(el), el);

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

  const isHighlighted = (msgId: string) =>
    Boolean(ui.msgSearchQuery.trim()) &&
    searchMatches.some((message) => message.id === msgId);

  const isCurrentMatch = (msgId: string) =>
    searchMatches.length > 0 && searchMatches[searchMatchIndex]?.id === msgId;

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
