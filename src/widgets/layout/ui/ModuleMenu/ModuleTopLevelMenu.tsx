import { Menu } from "antd";
import { IosVariant } from "./IosVariant";
import { ModuleCustomMenu } from "./ModuleCustomMenu";
import type { MenuItem } from "./lib";
import type { IProps as IModuleMenuProps, TSubMenuItem } from "./moduleMenuModel";

interface IProps {
  variant: IModuleMenuProps["variant"];
  menuItems: MenuItem[];
  activeKey: string;
  subItems?: TSubMenuItem["children"];
  pathname: string;
  onNavigate: (path: string) => void;
}

/** Верхний ряд модулей. Шапка его не показывает, поэтому файл грузится отдельно. */
export const ModuleTopLevelMenu = ({
  variant,
  menuItems,
  activeKey,
  subItems,
  pathname,
  onNavigate,
}: IProps) => {
  if (variant === "horizontal" || variant === "full") {
    return (
      <Menu
        onClick={(e) => onNavigate(e.key)}
        selectedKeys={[activeKey]}
        mode="horizontal"
        items={menuItems}
        theme="light"
        disabledOverflow
        className="flex-wrap p-2 border-b-0! full-style"
      />
    );
  }

  if (variant === "ios") {
    return (
      <IosVariant
        items={menuItems}
        activeKey={activeKey}
        handleNavigate={onNavigate}
        subItems={subItems}
        pathname={pathname}
      />
    );
  }

  return (
    <ModuleCustomMenu
      variant={variant}
      menuItems={menuItems}
      activeKey={activeKey}
      onNavigate={onNavigate}
    />
  );
};
