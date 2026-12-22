import { useCallback, useEffect, useRef, useState } from "react";
import type { IChatTypingEvent } from "../model";

/** Страховка от «залипшего» индикатора, если is_typing:false не дошёл. */
const TYPING_TTL_MS = 6000;

/** Кто печатает в беседе: состояние живёт только в памяти вкладки. */
export const useTypingIndicator = (currentUserId: number | null) => {
  // Индикатор набора помечен беседой: при переключении чата чужой «печатает…»
  // отпадает сам, без сброса состояния эффектом.
  const [typing, setTyping] = useState<{
    conversationId: number | null;
    userIds: number[];
  }>({ conversationId: null, userIds: [] });
  const typingTimersRef = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dropTyping = useCallback((userId: number) => {
    const timer = typingTimersRef.current.get(userId);
    if (timer) clearTimeout(timer);
    typingTimersRef.current.delete(userId);
    setTyping((prev) => ({
      ...prev,
      userIds: prev.userIds.filter((id) => id !== userId),
    }));
  }, []);

  const handleTyping = useCallback(
    (event: IChatTypingEvent) => {
      if (event.user_id === currentUserId) return;
      if (!event.is_typing) {
        dropTyping(event.user_id);
        return;
      }

      const timers = typingTimersRef.current;
      const existing = timers.get(event.user_id);
      if (existing) clearTimeout(existing);
      timers.set(
        event.user_id,
        setTimeout(() => dropTyping(event.user_id), TYPING_TTL_MS),
      );

      // Собеседник печатает — событие приходит снова и снова. Уже известного не
      // записываем повторно, иначе каждое событие перерисовывало бы экран чата.
      setTyping((prev) => {
        if (prev.conversationId !== event.conversation_id) {
          return { conversationId: event.conversation_id, userIds: [event.user_id] };
        }
        return prev.userIds.includes(event.user_id)
          ? prev
          : { ...prev, userIds: [...prev.userIds, event.user_id] };
      });
    },
    [currentUserId, dropTyping],
  );

  // Таймеры «печатает…» не должны пережить размонтирование чата.
  useEffect(() => {
    const timers = typingTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return { typing, handleTyping };
};
