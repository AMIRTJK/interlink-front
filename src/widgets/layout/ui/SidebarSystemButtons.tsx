import { useState } from "react";
import { tokenControl, useLogout } from "@shared/lib";
import { useNotificationCounters } from "@features/notifications";
import { useSessionLock } from "@features/Profile/ui/DesktopMode";
import { LogoutConfirmModal } from "./LogoutConfirmModal";
import { useLayoutMode } from "./useLayoutMode";
import { useDesignSettings } from "./useDesignSettings";
import { HeaderActionButtons } from "./header/HeaderActionButtons";
import type { TPopupPlacement } from "./header/headerModel";

interface IProps {
  collapsed: boolean;
  side: "left" | "right";
}

export const SidebarSystemButtons = ({ collapsed, side }: IProps) => {
  const { currentTheme, setCurrentTheme, currentBg, setCurrentBg } = useDesignSettings();
  const [layoutMode, setLayoutMode] = useLayoutMode();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => tokenControl.getDarkMode());
  const handleLogout = useLogout();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { lock } = useSessionLock();
  const [notifOpen, setNotifOpen] = useState(false);
  const { counters } = useNotificationCounters();
  const unreadCount = counters.unread;

  const tooltipPlacement: TPopupPlacement = collapsed
    ? side === "left"
      ? "right"
      : "left"
    : "top";

  const popoverPlacement: TPopupPlacement = collapsed
    ? side === "left"
      ? "rightBottom"
      : "leftBottom"
    : side === "left"
      ? "topLeft"
      : "topRight";

  const toggleTheme = () => {
    setIsDarkMode((prevMode) => {
      const newMode = !prevMode;
      tokenControl.setDarkMode(newMode);
      if (newMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return newMode;
    });
  };

  return (
    <>
      <HeaderActionButtons
        notifOpen={notifOpen}
        setNotifOpen={setNotifOpen}
        unreadCount={unreadCount}
        setIsDesktopActive={(active) => {
          if (active) lock();
        }}
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        currentTheme={currentTheme}
        setCurrentTheme={setCurrentTheme}
        currentBg={currentBg}
        setCurrentBg={setCurrentBg}
        layoutMode={layoutMode}
        setLayoutMode={setLayoutMode}
        setShowLogoutConfirm={setShowLogoutConfirm}
        tooltipPlacement={tooltipPlacement}
        popoverPlacement={popoverPlacement}
        isVertical={collapsed}
        className="justify-center px-1 mb-2"
      />

      <LogoutConfirmModal
        open={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
      />
    </>
  );
};
