import type { ReactNode } from "react";
import { Dropdown, type MenuProps } from "antd";
import "./style.css";

interface IProps {
  items: MenuProps["items"];
  children: ReactNode;
}

const ACTIONS_MENU_CLASS = "ui-actions-menu";

/**
 * Выпадающее меню действий по кнопке «…» / «⋮»: одно оформление во всех
 * списках, светлая и тёмная тема. Иконки пунктов красит само меню — цвет в
 * них не задаём.
 */
export const ActionsMenu = ({ items, children }: IProps) => (
  <Dropdown
    menu={{ items }}
    trigger={["click"]}
    placement="bottomRight"
    rootClassName={ACTIONS_MENU_CLASS}
  >
    {children}
  </Dropdown>
);
