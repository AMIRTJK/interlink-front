import { useState } from "react";
import { Link } from "react-router-dom";
import { tokenControl, useLogout, useDesignSettings } from "@shared/lib";
import { useNotificationCounters } from "@features/notifications";
import { Logo } from "@shared/ui";
import { AppRoutes, getEnvVar } from "@shared/config";
import { useSessionLock } from "@features/Profile/ui/DesktopMode";
import { LogoutConfirmModal } from "./LogoutConfirmModal";
import { useLayoutMode } from "./useLayoutMode";
import { useProfileUser } from "./useProfileUser";
import { HeaderActionButtons } from "./header/HeaderActionButtons";
import { getNavSurface, type INavSurfaceProps } from "./header/navSurface";
import { ModuleMenu } from "./ModuleMenu";
import "./header/borderlessNav.css";
import userAvatar from "../../../assets/images/user-avatar.jpg";

const resolvePhotoUrl = (path?: string | null): string => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:")) return path;
  const apiHost = getEnvVar("VITE_API_URL") || "";
  const host = apiHost.endsWith("/") ? apiHost.slice(0, -1) : apiHost;
  return `${host}${path.startsWith("/") ? path : `/${path}`}`;
};

export const BottomNav = ({ isBorderless }: INavSurfaceProps) => {
  const { userData, userName, userSubtitle } = useProfileUser();
  const photoKey = `${userData?.photo_url ?? ""}|${userData?.photo_path ?? ""}`;
  const [failedPhotoKey, setFailedPhotoKey] = useState<string | null>(null);
  const avatarError = failedPhotoKey === photoKey;
  const { currentTheme, setCurrentTheme, currentBg, setCurrentBg } = useDesignSettings();
  const [layoutMode, setLayoutMode] = useLayoutMode();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => tokenControl.getDarkMode());
  const handleLogout = useLogout();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { lock } = useSessionLock();
  const [notifOpen, setNotifOpen] = useState(false);
  const { counters } = useNotificationCounters();
  const unreadCount = counters.unread;

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      tokenControl.setDarkMode(next);
      if (next) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      return next;
    });
  };

  const surfaceClass = getNavSurface(
    isBorderless,
    "bottom",
    "ui-glass bg-white/40 dark:bg-th-base/40 backdrop-blur-3xl",
  );

  return (
    <div
      className={`${surfaceClass} fixed bottom-0 left-0 right-0 z-[90] border-t border-white/20 dark:border-th-high/30 transition-all duration-300 ease-in-out px-6 py-4 shadow-lg flex items-center justify-between gap-4`}
    >
      <div className="flex items-center gap-6 min-w-0">
        <Link to={AppRoutes.PROFILE} className="flex items-center gap-3 focus:outline-none rounded-lg shrink-0">
          <Logo className="text-base sm:text-lg md:text-xl text-zinc-900 dark:text-white" />
        </Link>
        <div className="hidden md:flex items-center gap-4 min-w-0 pl-6 border-l border-th-base/10 dark:border-th-high/40">
          <div className="relative shrink-0">
            <img
              decoding="async"
              src={avatarError ? userAvatar : (userData?.photo_url || resolvePhotoUrl(userData?.photo_path) || userAvatar)}
              alt="Аватар"
              className="w-11 h-11 rounded-[2.5rem] border-2 border-white/60 dark:border-th-base/60 object-cover shadow-lg"
              onError={() => setFailedPhotoKey(photoKey)}
            />
            <span className="absolute top-0 right-0 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-white/60 dark:border-th-base/60 bg-emerald-500 shadow-lg animate-live-breathe" />
            </span>
          </div>
          <div className="leading-tight min-w-0">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate max-w-[180px]">{userName}</h3>
            <p className="text-xs text-zinc-550 dark:text-zinc-400 truncate max-w-[220px]">{userSubtitle}</p>
          </div>
        </div>
      </div>
      <ModuleMenu variant="header" navLayout="top" />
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
        tooltipPlacement="top"
        popoverPlacement="topRight"
      />
      <LogoutConfirmModal open={showLogoutConfirm} onCancel={() => setShowLogoutConfirm(false)} onConfirm={handleLogout} />
    </div>
  );
};
