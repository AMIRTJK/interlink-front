import { Header } from "./Header";
import { RouteOutlet } from "./RouteOutlet";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { ChatFloatingButton } from "./ChatFloatingButton";
import type { TChatConnector } from "./chatConnector";
import { getThemeInfo } from "@shared/config";
import { resolveBackground } from "./designSettings";
import { useLayoutMode } from "./useLayoutMode";
import { useDesignSettings } from "@shared/lib";
import { If } from "@shared/ui";
import { NEW_YEAR_WINTER_BG, NewYearLayer, useNewYearMode } from "@features/NewYearMode";

interface IProps {
  ChatConnector: TChatConnector;
}

export const ProfileLayout = ({ ChatConnector }: IProps) => {
  const { currentTheme, setCurrentTheme, currentBg, setCurrentBg, isDarkMode } =
    useDesignSettings();

  const [layoutMode, setLayoutMode] = useLayoutMode();
  const hideHeader = layoutMode !== "top";

  const activeTheme = getThemeInfo(currentTheme);
  const activeBg = resolveBackground(currentBg, isDarkMode);
  const themeGradient = activeTheme.gradient;
  const { isEffectActive } = useNewYearMode();
  // Зимний фон новогоднего режима временно перекрывает выбранный, не трогая его.
  const bgSource = isEffectActive("winterBg") ? NEW_YEAR_WINTER_BG : activeBg;
  const bgClass = isDarkMode ? bgSource.dark : bgSource.light;

  return (
    <div
      className={`relative min-h-screen bg-gradient-to-br ${bgClass} ${
        isDarkMode ? "text-white" : "text-zinc-900"
      } transition-all duration-300`}
    >
      <div className="relative z-10 flex gap-6 px-6 py-4 min-h-screen transition-all duration-300 ease-in-out">
        {layoutMode === "left" && (
          <Sidebar
            side="left"
            setLayoutMode={setLayoutMode}
            themeGradient={themeGradient}
          />
        )}

        <div
          className="flex-1 min-w-0 flex flex-col gap-6 transition-all duration-300 ease-in-out"
          style={layoutMode === "bottom" ? { paddingBottom: 76 } : undefined}
        >
          <If is={!hideHeader}>
            <Header
              currentTheme={currentTheme}
              setCurrentTheme={setCurrentTheme}
              currentBg={currentBg}
              setCurrentBg={setCurrentBg}
              layoutMode={layoutMode}
              setLayoutMode={setLayoutMode}
            />
          </If>
          {/* data-page-bleed на странице: её фон выходит за поля раскладки до краёв
              окна (сбоку от меню — до самого меню), содержимое остаётся на месте. */}
          <main
            className={`flex-1 pb-10 overflow-x-hidden has-[[data-page-bleed]]:overflow-clip has-[[data-page-bleed]]:-mx-6 has-[[data-page-bleed]]:px-6 ${
              layoutMode === "bottom"
                ? "has-[[data-page-bleed]]:-mb-[92px] has-[[data-page-bleed]]:pb-[132px]"
                : "has-[[data-page-bleed]]:-mb-4 has-[[data-page-bleed]]:pb-14"
            }`}
          >
            <RouteOutlet context={{ currentTheme }} />
          </main>
        </div>

        {layoutMode === "right" && (
          <Sidebar
            side="right"
            setLayoutMode={setLayoutMode}
            themeGradient={themeGradient}
          />
        )}
      </div>

      {layoutMode === "bottom" && <BottomNav />}

      <ChatConnector>
        {(chat) => <ChatFloatingButton layoutMode={layoutMode} {...chat} />}
      </ChatConnector>

      <NewYearLayer isBottomNav={layoutMode === "bottom"} />
    </div>
  );
};
