import type { ReactNode } from "react";
import { tokenControl } from "@shared/lib";
import { useChat, useChatCounters } from "@widgets/Chat";
import type { IChatLauncherState } from "@widgets/layout";

interface IProps {
  children: (chat: IChatLauncherState) => ReactNode;
}

/** Связывает плавающую кнопку layout с чатом: два виджета не знают друг о друге. */
export const ChatConnector = ({ children }: IProps) => {
  const { isOpen, openChat } = useChat();
  const isAuthenticated = Boolean(tokenControl.get());
  const counters = useChatCounters(!isOpen && isAuthenticated);

  return children({
    isChatOpen: isOpen,
    unreadCount: counters.unread_messages || counters.unread_conversations || 0,
    onOpenChat: openChat,
  });
};
