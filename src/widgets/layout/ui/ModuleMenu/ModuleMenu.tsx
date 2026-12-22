import { lazy, Suspense } from "react";
import { AppRoutes } from "@shared/config/AppRoutes";
import { IProps } from "./moduleMenuModel";
import { ModuleMenuHeader } from "./ModuleMenuHeader";
import { ModuleSubMenuBar } from "./ModuleSubMenuBar";
import { useModuleMenuState } from "./useModuleMenuState";
import "./style.css";

const ModuleTopLevelMenu = lazy(() =>
  import("./ModuleTopLevelMenu").then((m) => ({
    default: m.ModuleTopLevelMenu,
  })),
);

export const ModuleMenu = ({
  variant,
  hideTopLevel,
  navLayout = "top",
  collapsed,
}: IProps) => {
  const {
    pathname,
    menuItems,
    activeKey,
    subItems,
    handleNavigate,
  } = useModuleMenuState(variant);

  if (variant === "header") {
    return (
      <ModuleMenuHeader
        menuItems={menuItems}
        pathname={pathname}
        navLayout={navLayout}
        collapsed={collapsed}
        onNavigate={handleNavigate}
      />
    );
  }

  const hasSubMenu =
    (variant === "compact" || variant === "modern") &&
    !!subItems &&
    activeKey !== AppRoutes.HR;

  if (hideTopLevel && !hasSubMenu) {
    return null;
  }

  return (
    <div className={`menu-container ${variant}-mode ui-glass ui-glass--forced`}>
      {hideTopLevel ? null : (
        <Suspense fallback={null}>
          <ModuleTopLevelMenu
            variant={variant}
            menuItems={menuItems}
            activeKey={activeKey}
            subItems={subItems}
            pathname={pathname}
            onNavigate={handleNavigate}
          />
        </Suspense>
      )}

      <ModuleSubMenuBar
        variant={variant}
        activeKey={activeKey}
        subItems={subItems}
        pathname={pathname}
        onNavigate={handleNavigate}
      />
    </div>
  );
};
