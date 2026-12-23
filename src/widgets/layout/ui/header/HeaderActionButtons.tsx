import { lazy, Suspense } from "react";
import { Popover } from "antd";
import { Bell, Loader2 } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import type { LayoutMode } from "../designSettings";
import { HeaderAppearanceMenu } from "./HeaderAppearanceMenu";
import { HeaderPageMenu } from "./HeaderPageMenu";
import { HeaderSessionMenu } from "./HeaderSessionMenu";
import {
  HEADER_ICON_BUTTON_CLASS,
  HEADER_POPOVER_INNER_STYLE,
  type TPopupPlacement,
} from "./headerModel";

// Глубокий путь намеренный: публичный индекс фичи статически нужен шапке ради
// счётчика, и список уведомлений через него не отделился бы в свой файл.
const NotificationsPopover = lazy(() =>
  import("@features/notifications/ui/NotificationsPopover").then((m) => ({
    default: m.NotificationsPopover,
  })),
);

// Повторяет размеры самого списка в состоянии загрузки, чтобы окно не прыгало.
const NOTIFICATIONS_FALLBACK = (
  <div className="ui-glass-overlay w-80 bg-white dark:bg-th-raised rounded-[2.5rem] overflow-hidden">
    <div className="px-5 pt-5 pb-3 border-b border-gray-100 dark:border-th-high/60">
      <span className="font-semibold text-gray-800 dark:text-zinc-100">
        Уведомления
      </span>
    </div>
    <div className="p-3">
      <div className="flex justify-center items-center py-10 text-gray-400 dark:text-zinc-500">
        <Loader2 size={22} className="animate-spin" />
      </div>
    </div>
  </div>
);

interface IHeaderActionButtonsProps {
  notifOpen: boolean;
  setNotifOpen: (open: boolean) => void;
  unreadCount: number;
  setIsDesktopActive: (active: boolean) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  currentTheme?: string;
  setCurrentTheme?: (theme: string) => void;
  currentBg?: string;
  setCurrentBg?: (bg: string) => void;
  layoutMode: LayoutMode;
  setLayoutMode?: (layout: LayoutMode) => void;
  setShowLogoutConfirm: (show: boolean) => void;
  tooltipPlacement?: TPopupPlacement;
  popoverPlacement?: TPopupPlacement;
  isVertical?: boolean;
  className?: string;
}

// Уведомления остаются отдельной кнопкой: счётчик непрочитанных должен быть на
// виду, а поповер со списком у неё и так свой.
export const HeaderActionButtons = ({
  notifOpen,
  setNotifOpen,
  unreadCount,
  setIsDesktopActive,
  isDarkMode,
  toggleTheme,
  currentTheme,
  setCurrentTheme,
  currentBg,
  setCurrentBg,
  layoutMode,
  setLayoutMode,
  setShowLogoutConfirm,
  tooltipPlacement = "bottom",
  popoverPlacement = "bottomRight",
  isVertical = false,
  className,
}: IHeaderActionButtonsProps) => (
  <div
    className={cn(
      "flex items-center gap-2 shrink-0",
      isVertical && "flex-col",
      className,
    )}
  >
    <HeaderAppearanceMenu
      isDarkMode={isDarkMode}
      toggleTheme={toggleTheme}
      currentTheme={currentTheme}
      setCurrentTheme={setCurrentTheme}
      tooltipPlacement={tooltipPlacement}
      popoverPlacement={popoverPlacement}
    />

    <HeaderPageMenu
      isDarkMode={isDarkMode}
      currentBg={currentBg}
      setCurrentBg={setCurrentBg}
      layoutMode={layoutMode}
      setLayoutMode={setLayoutMode}
      tooltipPlacement={tooltipPlacement}
      popoverPlacement={popoverPlacement}
    />

    <Popover
      content={
        <Suspense fallback={NOTIFICATIONS_FALLBACK}>
          <NotificationsPopover open={notifOpen} />
        </Suspense>
      }
      open={notifOpen}
      onOpenChange={setNotifOpen}
      trigger="click"
      placement={popoverPlacement}
      arrow={false}
      overlayInnerStyle={HEADER_POPOVER_INNER_STYLE}
    >
      <Tooltip title="Уведомления" placement={tooltipPlacement}>
        <button type="button" aria-label="Уведомления" className={HEADER_ICON_BUTTON_CLASS}>
          <Bell size={18} strokeWidth={2.2} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-rose-500 text-[9px] text-white flex items-center justify-center rounded-full font-bold shadow-lg">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </Tooltip>
    </Popover>

    <HeaderSessionMenu
      onLock={() => setIsDesktopActive(true)}
      onLogout={() => setShowLogoutConfirm(true)}
      tooltipPlacement={tooltipPlacement}
      popoverPlacement={popoverPlacement}
    />
  </div>
);
