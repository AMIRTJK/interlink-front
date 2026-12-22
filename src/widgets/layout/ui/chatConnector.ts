import type { ComponentType, ReactNode } from "react";

export interface IChatLauncherState {
  isChatOpen: boolean;
  unreadCount: number;
  onOpenChat: () => void;
}

/**
 * Источник данных чата для плавающей кнопки. Чат — соседний виджет, поэтому
 * layout не обращается к нему сам, а получает связку из слоя app.
 */
export type TChatConnector = ComponentType<{
  children: (chat: IChatLauncherState) => ReactNode;
}>;
