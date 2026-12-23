import { lazy, Suspense, useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  ClipboardList,
  Calendar as CalendarIcon,
  BarChart2,
  FolderOpen,
} from "lucide-react";
import { IUser } from "@entities/login";
import { AppRoutes, getThemeInfo, readThemeKey } from "@shared/config";
import { Loader, Tooltip } from "@shared/ui";

import type { IProfileSlots } from "../model";
import { ProfileInfoTab } from "./tabs/ProfileInfoTab";

const importAnalyticsTab = () => import("./tabs/AnalyticsTab");
const importFilesTab = () => import("./tabs/FilesTab");

const AnalyticsTab = lazy(() =>
  importAnalyticsTab().then((m) => ({ default: m.AnalyticsTab }))
);
const FilesTab = lazy(() =>
  importFilesTab().then((m) => ({ default: m.FilesTab }))
);

type TabKey = "profile" | "tasks" | "calendar" | "analytics" | "files";

const OWN_TAB_PRELOADERS: Partial<Record<TabKey, () => Promise<unknown>>> = {
  analytics: importAnalyticsTab,
  files: importFilesTab,
};

const TAB_FALLBACK = (
  <div className="flex justify-center items-center min-h-[350px]">
    <Loader />
  </div>
);

interface ITab {
  key: TabKey;
  label: string;
  icon: React.ReactNode;
}

const TABS: ITab[] = [
  { key: "profile", label: "Профиль", icon: <User size={16} /> },
  { key: "tasks", label: "Мои заметки", icon: <ClipboardList size={16} /> },
  { key: "calendar", label: "Календарь", icon: <CalendarIcon size={16} /> },
  { key: "analytics", label: "Аналитика", icon: <BarChart2 size={16} /> },
  { key: "files", label: "Файлы", icon: <FolderOpen size={16} /> },
];

interface IProps {
  slots: IProfileSlots;
  userData: IUser | null;
  isLoading: boolean;
  onOpenSettings: () => void;
  currentTheme?: string;
  unreadFilesCount?: number;
  onSharedFilesViewed?: () => void;
  unreadCalendarCount?: number;
  onCalendarViewed?: () => void;
  unreadTasksCount?: number;
  onTasksViewed?: () => void;
}

export const PersonalCabinet = ({
  slots,
  userData,
  isLoading,
  onOpenSettings,
  currentTheme,
  unreadFilesCount = 0,
  onSharedFilesViewed,
  unreadCalendarCount = 0,
  onCalendarViewed,
  unreadTasksCount = 0,
  onTasksViewed,
}: IProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const themeKey = currentTheme || readThemeKey();
  const activeTheme = getThemeInfo(themeKey);

  const getTabFromPath = (pathname: string): TabKey => {
    if (pathname.includes(AppRoutes.PROFILE_TASKS)) return "tasks";
    if (pathname.includes(AppRoutes.PROFILE_CALENDAR)) return "calendar";
    if (pathname.includes(AppRoutes.PROFILE_ANALYTICS)) return "analytics";
    if (pathname.includes(AppRoutes.PROFILE_FILES)) return "files";
    return "profile";
  };

  const activeTab = getTabFromPath(location.pathname);

  useEffect(() => {
    if (activeTab === "calendar" && unreadCalendarCount > 0) {
      onCalendarViewed?.();
    }
    if (activeTab === "tasks" && unreadTasksCount > 0) {
      onTasksViewed?.();
    }
  }, [activeTab, unreadCalendarCount, onCalendarViewed, unreadTasksCount, onTasksViewed]);

  // Прогрев чанка вкладки до перехода: к моменту переключения модуль уже в кэше
  // загрузчика, поэтому Suspense чаще всего вообще не срабатывает.
  const preloadTab = useCallback(
    (key: TabKey) => {
      const preload =
        key === "tasks" || key === "calendar"
          ? slots[key].preload
          : OWN_TAB_PRELOADERS[key];
      preload?.().catch(() => undefined);
    },
    [slots],
  );

  const handleTabChange = (key: TabKey) => {
    preloadTab(key);
    // Повторный клик по открытой вкладке не должен стирать её фильтры из адреса.
    if (key === activeTab) return;
    const tabRoutes: Record<TabKey, string> = {
      profile: AppRoutes.PROFILE,
      tasks: AppRoutes.PROFILE_TASKS,
      calendar: AppRoutes.PROFILE_CALENDAR,
      analytics: AppRoutes.PROFILE_ANALYTICS,
      files: AppRoutes.PROFILE_FILES,
    };
    navigate(tabRoutes[key]);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <ProfileInfoTab
            userData={userData}
            isLoading={isLoading}
            onEdit={onOpenSettings}
            currentTheme={themeKey}
          />
        );
      case "analytics":
        return <AnalyticsTab />;
      case "tasks":
        return <slots.tasks.Component />;
      case "calendar":
        return <slots.calendar.Component />;
      case "files":
        return (
          <FilesTab
            unreadSharedCount={unreadFilesCount}
            onSharedFilesViewed={onSharedFilesViewed}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/40 dark:bg-th-raised/90 backdrop-blur-3xl p-2 rounded-[2.5rem] ui-glass border border-zinc-200 dark:border-th-high/50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              onPointerEnter={() => preloadTab(tab.key)}
              onFocus={() => preloadTab(tab.key)}
              className={`relative flex items-center gap-2 px-5 py-2.5 rounded-[2.5rem] border-0 outline-none focus:outline-none focus-visible:outline-none text-sm font-semibold transition-all cursor-pointer ${
                activeTab === tab.key
                  ? "text-white"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              {activeTab === tab.key && (
                <motion.div
                  layoutId="profileActiveTabBg"
                  className={`absolute inset-0 bg-gradient-to-r ${activeTheme.gradient} rounded-[2.5rem] shadow-lg`}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {tab.icon}
                {tab.label}
                {tab.key === "files" && unreadFilesCount > 0 && (
                  <Tooltip title="Новые доступные файлы">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  </Tooltip>
                )}
                {tab.key === "tasks" && unreadTasksCount > 0 && (
                  <Tooltip title="Новые уведомления по задачам">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  </Tooltip>
                )}
                {tab.key === "calendar" && unreadCalendarCount > 0 && (
                  <Tooltip title="Новые события календаря">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  </Tooltip>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Suspense fallback={TAB_FALLBACK}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </Suspense>
    </div>
  );
};
