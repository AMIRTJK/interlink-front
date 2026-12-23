import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AppRoutes, getThemeInfo } from "@shared/config";
import { ModuleMenu } from "./ModuleMenu";
import { RouteOutlet } from "./RouteOutlet";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { ChatFloatingButton } from "./ChatFloatingButton";
import type { TChatConnector } from "./chatConnector";
import { useCorrespondenceRoute, useDesignSettings } from "@shared/lib";
import { Navbar } from "./Navbar";
import { useNavbar, useTabs } from "@shared/lib/hooks";
import { useLayoutMode } from "./useLayoutMode";
import { resolveBackground } from "./designSettings";
import { If } from "@shared/ui";
import { NEW_YEAR_WINTER_BG, NewYearLayer, useNewYearMode } from "@features/NewYearMode";

interface IProps {
  ChatConnector: TChatConnector;
}

export const MainLayout = ({ ChatConnector }: IProps) => {
  const { pathname } = useLocation();
  const { shouldHideUI } = useCorrespondenceRoute();
  const { variant } = useNavbar();
  const { tabMode } = useTabs();
  const [layoutMode, setLayoutMode] = useLayoutMode();
  const { currentTheme, setCurrentTheme, currentBg, setCurrentBg, isDarkMode } =
    useDesignSettings();

  // Раздел «Чат» — полноэкранный: навигация остаётся на месте, а сам чат
  // разворачивается край в край, гася отступы рабочей области. Отступ под нижним
  // меню не гасим, иначе чат уйдёт под него.
  const isChatModule =
    pathname === AppRoutes.CHAT || pathname.startsWith(`${AppRoutes.CHAT}/`);

  // Эффект обязан стоять до раннего return по shouldHideUI: этот флаг зависит от
  // pathname и переключается на уже смонтированном layout, а хук после return
  // менял бы их количество между рендерами.
  useEffect(() => {
    if (isChatModule) {
      const origOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = origOverflow;
      };
    }
  }, [isChatModule]);

  const activeTheme = getThemeInfo(currentTheme);
  const activeBg = resolveBackground(currentBg, isDarkMode);
  const themeGradient = activeTheme.gradient;
  const { isEffectActive } = useNewYearMode();
  // Зимний фон новогоднего режима временно перекрывает выбранный, не трогая его.
  const bgSource = isEffectActive("winterBg") ? NEW_YEAR_WINTER_BG : activeBg;
  const bgClass = isDarkMode ? bgSource.dark : bgSource.light;

  // Детальные экраны корреспонденции скрывают всю навигацию — раскладку не применяем.
  if (shouldHideUI) {
    return (
      <div
        className={`min-h-screen flex flex-col bg-gradient-to-br ${bgClass} ${
          isDarkMode ? "text-white" : "text-zinc-900"
        } transition-all duration-300`}
      >
        <div className="flex-grow flex flex-col min-w-0">
          <main className="flex-grow min-w-0">
            <RouteOutlet />
          </main>
        </div>
        <NewYearLayer />
      </div>
    );
  }

  // iOS-навбар — самостоятельная раскладка, боковое/нижнее меню к нему не применяем.
  const effectiveLayout = variant === "ios" ? "top" : layoutMode;
  const hideHeader = effectiveLayout !== "top";

  const showSidebarLeft = effectiveLayout === "left";
  const showSidebarRight = effectiveLayout === "right";
  const showBottomNav = effectiveLayout === "bottom";

  // Гасим горизонтальные отступы рабочей области (px-6), чтобы чат лёг край в край,
  // как во всплывающем окне. Нижний отступ снимает сама колонка (pb-0), а не
  // отрицательный margin: иначе чат вылезал бы за её границу и обрезался.
  const chatShellClass = isChatModule
    ? "-mx-6 w-[calc(100%+48px)] flex-1 min-h-0 overflow-hidden"
    : "";

  return (
    <div
      data-nav-flush={isChatModule || undefined}
      className={`relative ${
        isChatModule ? "h-screen max-h-screen overflow-hidden" : "min-h-screen"
      } flex flex-col bg-gradient-to-br ${bgClass} ${
        isDarkMode ? "text-white" : "text-zinc-900"
      } transition-all duration-300`}
    >
      {/* Обрезку (overflow-hidden) на рабочей области держать нельзя: она делает
          контейнер скролл-портом и ломает две вещи сразу — sticky-хедер прижимается
          не к верху страницы, а к внутренней границе padding (отсюда отступ сверху),
          и full-bleed элементы с отрицательным margin обрезаются вместе с его фоном.
          Высоту чата держат h-full/min-h-0 по цепочке и overflow у самого чата, а
          страницу от прокрутки защищает overflow-hidden на корне. */}
      <div className={`relative z-10 flex flex-grow gap-6 px-6 pt-4 ${isChatModule && !showBottomNav ? "pb-0" : "pb-4"} transition-all duration-300 ease-in-out min-w-0 ${isChatModule ? "h-full min-h-0" : ""}`}>
        {showSidebarLeft && (
          <Sidebar side="left" setLayoutMode={setLayoutMode} themeGradient={themeGradient} />
        )}

        <div
          className={`flex-1 min-w-0 flex flex-col ${isChatModule ? "h-full min-h-0" : "gap-6"} transition-all duration-300 ease-in-out`}
          style={showBottomNav ? { paddingBottom: 76 } : undefined}
        >
          <If is={!hideHeader}>
            <Header
              currentTheme={currentTheme}
              setCurrentTheme={setCurrentTheme}
              currentBg={currentBg}
              setCurrentBg={setCurrentBg}
              layoutMode={effectiveLayout}
              setLayoutMode={setLayoutMode}
            />
          </If>
          {variant === "ios" ? (
            <Navbar />
          ) : (
            <ModuleMenu variant="modern" hideTopLevel />
          )}
          <main
            className={`flex-grow min-w-0 flex flex-col ${
              variant === "ios" || tabMode === "on" ? "pb-30" : ""
            } ${chatShellClass}`}
          >
            <RouteOutlet />
          </main>
        </div>

        {showSidebarRight && (
          <Sidebar side="right" setLayoutMode={setLayoutMode} themeGradient={themeGradient} />
        )}
      </div>

      {showBottomNav && <BottomNav />}

      <ChatConnector>
        {(chat) => <ChatFloatingButton layoutMode={effectiveLayout} {...chat} />}
      </ChatConnector>

      <NewYearLayer isBottomNav={showBottomNav} />
    </div>
  );
};
