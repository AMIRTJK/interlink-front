import type { ReactNode } from "react";
import { Dropdown, type MenuProps } from "antd";
import "./rowActionsMenu.css";

interface IProps {
  items: MenuProps["items"];
  children: ReactNode;
}

const ROW_ACTIONS_MENU_CLASS = "registry-row-menu";

/** Меню «…» у письма в списке и в блоках: одно оформление для обоих видов. */
export const RowActionsMenu = ({ items, children }: IProps) => (
  <Dropdown
    menu={{ items }}
    trigger={["click"]}
    placement="bottomRight"
    rootClassName={ROW_ACTIONS_MENU_CLASS}
  >
    {children}
  </Dropdown>
);
