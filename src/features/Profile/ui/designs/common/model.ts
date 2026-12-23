import {
  BarChart2,
  Calendar,
  ClipboardList,
  FolderOpen,
  User,
  type LucideIcon,
} from "lucide-react";
import type { IUser } from "@entities/login";

export type TCabinetTab = "profile" | "tasks" | "calendar" | "analytics" | "files";

interface ICabinetTab {
  key: TCabinetTab;
  label: string;
  Icon: LucideIcon;
  /** Подсказка точки непрочитанного. */
  unreadHint?: string;
}

export const CABINET_TABS: ICabinetTab[] = [
  { key: "profile", label: "Профиль", Icon: User },
  { key: "tasks", label: "Мои заметки", Icon: ClipboardList, unreadHint: "Новые уведомления по задачам" },
  { key: "calendar", label: "Календарь", Icon: Calendar, unreadHint: "Новые события календаря" },
  { key: "analytics", label: "Аналитика", Icon: BarChart2 },
  { key: "files", label: "Файлы", Icon: FolderOpen, unreadHint: "Новые доступные файлы" },
];

export interface ICabinetNavProps {
  activeTab: TCabinetTab;
  /** Классы градиента темы: `from-… via-… to-…`. */
  gradient: string;
  unreadCounts: Partial<Record<TCabinetTab, number>>;
  onSelect: (tab: TCabinetTab) => void;
  onPreload: (tab: TCabinetTab) => void;
}

export interface IProfileInfoDesignProps {
  userData: IUser | null;
  gradient: string;
  onEdit: () => void;
}
