import type { LucideIcon } from "lucide-react";

// Описание вкладки HR-модуля
export interface IHrTab {
  key: string;
  label: string;
  path: string; // абсолютный путь роута
  Icon: LucideIcon;
}

// Название раздела на экране не показываем (его называет активная вкладка),
// но оно остаётся заголовком страницы для экранных дикторов.
export interface IHrHeaderProps {
  title?: string;
}
