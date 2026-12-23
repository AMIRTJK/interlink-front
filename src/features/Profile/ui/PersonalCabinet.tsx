import { lazy, Suspense, useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { IUser } from "@entities/login";
import { AppRoutes, getThemeInfo, readThemeKey } from "@shared/config";
import { useCabinetBorders } from "@shared/lib";
import { Loader } from "@shared/ui";

import type { IProfileSlots } from "../model";
import type { TCabinetTab } from "./designs/common/model";
import { CabinetNavBordered } from "./designs/bordered/CabinetNavBordered";
import { CabinetNavBorderless } from "./designs/borderless/CabinetNavBorderless";
import { ProfileInfoTab } from "./tabs/ProfileInfoTab";

const importAnalyticsTab = () => import("./tabs/AnalyticsTab");
const importFilesTab = () => import("./tabs/FilesTab");

const AnalyticsTab = lazy(() =>
  importAnalyticsTab().then((m) => ({ default: m.AnalyticsTab }))
);
const FilesTab = lazy(() =>
  importFilesTab().then((m) => ({ default: m.FilesTab }))
);

const OWN_TAB_PRELOADERS: Partial<Record<TCabinetTab, () => Promise<unknown>>> = {
  analytics: importAnalyticsTab,
  files: importFilesTab,
};

const TAB_FALLBACK = (
  <div className="flex justify-center items-center min-h-[350px]">
    <Loader />
  </div>
);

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
  const { hasBorders } = useCabinetBorders();
  const CabinetNav = hasBorders ? CabinetNavBordered : CabinetNavBorderless;

  const getTabFromPath = (pathname: string): TCabinetTab => {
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
    (key: TCabinetTab) => {
      const preload =
        key === "tasks" || key === "calendar"
          ? slots[key].preload
          : OWN_TAB_PRELOADERS[key];
      preload?.().catch(() => undefined);
    },
    [slots],
  );

  const handleTabChange = (key: TCabinetTab) => {
    preloadTab(key);
    // Повторный клик по открытой вкладке не должен стирать её фильтры из адреса.
    if (key === activeTab) return;
    const tabRoutes: Record<TCabinetTab, string> = {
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
      <CabinetNav
        activeTab={activeTab}
        gradient={activeTheme.gradient}
        unreadCounts={{
          tasks: unreadTasksCount,
          calendar: unreadCalendarCount,
          files: unreadFilesCount,
        }}
        onSelect={handleTabChange}
        onPreload={preloadTab}
      />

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
