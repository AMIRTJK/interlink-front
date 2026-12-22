import { createContext, useContext } from "react";

type ChatContextValue = {
  isOpen: boolean;
  /** Развёрнут ли всплывающий чат на весь экран. */
  isExpanded: boolean;
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  toggleExpand: () => void;
};

export const ChatContext = createContext<ChatContextValue | null>(null);

export const useChat = (): ChatContextValue => {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useChat must be used within a <ChatProvider>");
  }
  return ctx;
};
