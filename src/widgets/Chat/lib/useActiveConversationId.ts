import { useEffect, useState } from "react";

const LAST_ACTIVE_CHAT_KEY = "chat:last-active-conversation-id";

export const readLastActiveConversationId = (): number | null => {
  try {
    const raw = localStorage.getItem(LAST_ACTIVE_CHAT_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
};

/** Id открытой беседы: стартует с последней открытой и запоминается в localStorage. */
export const useActiveConversationId = () => {
  const [activeConversationId, setActiveConversationId] = useState<number | null>(
    readLastActiveConversationId,
  );

  useEffect(() => {
    if (activeConversationId) {
      try {
        localStorage.setItem(LAST_ACTIVE_CHAT_KEY, String(activeConversationId));
      } catch (e) {
        console.error("Не удалось сохранить последний открытый чат:", e);
      }
    }
  }, [activeConversationId]);

  return [activeConversationId, setActiveConversationId] as const;
};
