import { Link } from "react-router-dom";
import { useState } from "react";
import { Layout, ChevronLeft, ChevronRight } from "lucide-react";
import { AppRoutes, getEnvVar } from "@shared/config";
import { Logo, Tooltip } from "@shared/ui";
import { ModuleMenu } from "./ModuleMenu";
import { SidebarSystemButtons } from "./SidebarSystemButtons";
import { LayoutMode } from "./designSettings";
import { useProfileUser } from "./useProfileUser";
import { useSidebarCollapsed } from "./useSidebarCollapsed";
import { getNavSurface, type INavSurfaceProps } from "./header/navSurface";
import "./header/borderlessNav.css";
import userAvatar from "../../../assets/images/user-avatar.jpg";

const resolvePhotoUrl = (path?: string | null): string => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:")) {
    return path;
  }
  const apiHost = getEnvVar("VITE_API_URL") || "";
  const host = apiHost.endsWith("/") ? apiHost.slice(0, -1) : apiHost;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${host}${p}`;
};

interface IProps extends INavSurfaceProps {
  /** С какой стороны расположена панель — влияет на положение кнопки сворачивания. */
  side: "left" | "right";
  setLayoutMode?: (layout: LayoutMode) => void;
  /** Градиент активной темы для логотипа. */
  themeGradient: string;
}

/**
 * Боковая навигационная панель личного кабинета (режимы «Левое меню» / «Правое меню»).
 *
 * Содержит: логотип, навигацию по модулям, а внизу — аватар и ФИО пользователя
 * и кнопку «Верхнее меню» для возврата к стандартной раскладке. Системные кнопки
 * (уведомления, чат, тема и т.д.) остаются в верхнем хедере — они здесь не дублируются.
 */
export const Sidebar = ({ side, themeGradient, isBorderless }: IProps) => {
  const [collapsed, setCollapsed] = useSidebarCollapsed();

  const { userData, userName, userSubtitle } = useProfileUser();
  const photoKey = `${userData?.photo_url ?? ""}|${userData?.photo_path ?? ""}`;
  const [failedPhotoKey, setFailedPhotoKey] = useState<string | null>(null);
  const avatarError = failedPhotoKey === photoKey;

  const isLeft = side === "left";
  const surfaceClass = getNavSurface(
    isBorderless,
    "side",
    "ui-glass bg-white/40 dark:bg-th-base/40 backdrop-blur-3xl",
  );

  return (
    <aside
      className={`${
        collapsed ? "w-16" : "w-[256px]"
      } shrink-0 self-start sticky top-4 transition-all duration-300 ease-in-out`}
    >
      <div
        className={`relative ${surfaceClass} rounded-[2.5rem] border border-white/20 dark:border-th-high/30 shadow-lg flex flex-col h-[calc(100vh-2rem)] py-5 transition-all duration-300 ease-in-out`}
      >
        <Tooltip
          title={collapsed ? "Развернуть" : "Свернуть"}
          placement={isLeft ? "right" : "left"}
        >
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Развернуть меню" : "Свернуть меню"}
            className={`absolute ${
              isLeft ? "-right-3" : "-left-3"
            } top-8 z-20 w-6 h-6 rounded-full bg-white dark:bg-th-raised border border-white/40 dark:border-th-high/50 shadow-md flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer`}
          >
            {isLeft ? (
              collapsed ? (
                <ChevronRight size={14} />
              ) : (
                <ChevronLeft size={14} />
              )
            ) : collapsed ? (
              <ChevronLeft size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        </Tooltip>

        {/* Логотип */}
        <Link
          to={AppRoutes.PROFILE}
          aria-label="На главную"
          className={`flex items-center gap-2.5 mb-6 min-w-0 focus:outline-none ${
            collapsed
              ? "justify-center px-0"
              : isLeft
                ? "pl-4 pr-6"
                : "pl-6 pr-4"
          }`}
        >
          <div
            className={`w-9 h-9 bg-linear-to-br ${themeGradient} rounded-[2.5rem] flex items-center justify-center shadow-lg shrink-0`}
          >
            <Layout className="text-white" size={18} />
          </div>
          {!collapsed && (
            <Logo className="text-[13px] text-zinc-900 dark:text-white" />
          )}
        </Link>

        {/* Навигация по модулям */}
        <div className="flex-1 px-3 overflow-y-auto">
          <ModuleMenu variant="header" navLayout="sidebar" collapsed={collapsed} />
        </div>

        <div className="px-3 pt-4 mt-2 border-t border-white/20 dark:border-th-high/30 flex flex-col gap-2">
          <SidebarSystemButtons collapsed={collapsed} side={side} />
          <div
            className={`flex items-center gap-3 px-1 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="relative shrink-0">
              <img
                decoding="async"
                src={avatarError ? userAvatar : (userData?.photo_url || resolvePhotoUrl(userData?.photo_path) || userAvatar)}
                alt="Аватар пользователя"
                className="w-10 h-10 rounded-[2.5rem] border-2 border-white/60 dark:border-th-base/60 object-cover shadow-lg"
                onError={() => setFailedPhotoKey(photoKey)}
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white/60 dark:border-th-base/60 bg-emerald-500" />
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <h3 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                  {userName}
                </h3>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {userSubtitle}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
