import { useCallback, useState } from "react";
import type { useChatUiState } from "./useChatUiState";
import type { useChatData } from "./useChatData";

/** Прокрутка ленты: кнопка «Вниз» и догрузка старых сообщений у верхнего края. */
export const useFeedScroll = (
  ui: ReturnType<typeof useChatUiState>,
  data: ReturnType<typeof useChatData>,
) => {
  const { scrollRef } = ui;

  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
      setShowScrollBottom(false);
    }
  }, [scrollRef]);

  /** Догрузка старых сообщений при прокрутке ленты к началу и проверка кнопки "Вниз". */
  const { hasOlder, isLoadingOlder, loadOlder } = data;
  const handleMessagesScroll = useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;

    const isScrolledUp =
      node.scrollHeight - node.scrollTop - node.clientHeight > 200;
    setShowScrollBottom(isScrolledUp);

    if (!hasOlder || isLoadingOlder) return;
    if (node.scrollTop > 80) return;
    void loadOlder();
  }, [scrollRef, hasOlder, isLoadingOlder, loadOlder]);

  return { showScrollBottom, scrollToBottom, handleMessagesScroll };
};
