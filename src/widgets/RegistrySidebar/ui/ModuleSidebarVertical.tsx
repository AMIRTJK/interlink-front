import React from "react";
import { motion, LayoutGroup, AnimatePresence } from "framer-motion";
import { Layout, Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { AppRoutes } from "@shared/config";
import { SidebarItem } from "./SidebarItem";
import { sideBarIcons } from "../lib/sidebarIcons";
import {
  containerVariants,
  itemWrapperVariants,
  layoutHorizontalIcon,
} from "../lib/constants";
import { MenuItem } from "../model";
import { Logo, Tooltip } from "@shared/ui";

const { Sider } = Layout;

interface IProps {
  variant: "vertical";
  onVariantChange?: (variant: "horizontal" | "vertical") => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  finalMenuItems: MenuItem[];
  activeKey: string;
  handleAddClick: (pId: number | null) => void;
  navigate: (p: string) => void;
  isInternal: boolean;
  isLoading?: boolean;
}

export const ModuleSidebarVertical: React.FC<IProps> = ({
  variant,
  onVariantChange,
  collapsed,
  setCollapsed,
  finalMenuItems,
  activeKey,
  handleAddClick,
  navigate,
  isInternal,
}) => {
  return (
    <Sider
      theme="light"
      collapsible
      collapsed={collapsed}
      trigger={null}
      width="325px"
      collapsedWidth="80px"
      className={`ui-glass ui-glass--forced min-h-[480px]! border border-gray-200/80! dark:border-th-high/80! bg-white! dark:bg-th-raised! shadow-md! rounded-3xl! ${collapsed ? "p-4!" : "p-6!"} ${
        collapsed ? "w-[80px]! max-w-[80px]!" : "min-w-[301px]! max-w-[330px]!"
      } transition-all duration-500 ease-[0.23,1,0.32,1]`}
    >
      <div className="flex flex-col h-full">
        <div
          className={`flex items-center gap-3 shrink-0 py-6 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {!collapsed && (
            <div
              className="min-w-0 flex-1 flex items-center cursor-pointer"
              onClick={() => navigate(AppRoutes.PROFILE)}
            >
              <Logo className="max-w-full text-lg text-zinc-900 dark:text-white" />
            </div>
          )}
          <div className="flex shrink-0 items-center gap-2">
            {!collapsed && (
              <Tooltip title="Создать папку" placement="top">
                <Button
                  type="text"
                  icon={<PlusOutlined />}
                  onClick={() => handleAddClick(null)}
                  className="h-6! w-6! text-gray-500! dark:text-slate-400! hover:text-th-accent-600 addFolderRootSideBar"
                />
              </Tooltip>
            )}

            <Tooltip title={collapsed ? "Развернуть" : "Свернуть"} placement={collapsed ? "right" : "top"}>
              <Button
                type="text"
                onClick={() => setCollapsed(!collapsed)}
                className={
                  collapsed
                    ? "mx-auto h-7! w-7! outline-none! focus:outline-none! text-gray-500! dark:text-slate-400! hover:text-th-accent-600"
                    : "ml-auto outline-none! focus:outline-none! text-gray-500! dark:text-slate-400! hover:text-th-accent-600"
                }
                icon={
                  <span
                    dangerouslySetInnerHTML={{ __html: sideBarIcons.collapseIcon }}
                    className="flex items-center justify-center w-full h-full"
                  />
                }
              />
            </Tooltip>
            {!collapsed && (
              <Tooltip title="Горизонтальный вид" placement="top">
                <Button
                  type="text"
                  icon={
                    <span
                      dangerouslySetInnerHTML={{ __html: layoutHorizontalIcon }}
                      className="flex items-center justify-center transition-all"
                    />
                  }
                  onClick={() => onVariantChange?.("horizontal")}
                  className="h-7! w-7! flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 rounded-lg group text-gray-500! dark:text-slate-400! hover:text-th-accent-600"
                />
              </Tooltip>
            )}
          </div>
        </div>

        <motion.div
          key={`${variant}-${isInternal ? "internal" : "external"}`}
          className="flex-1 flex flex-col gap-1.5 overflow-y-auto custom-scrollbar"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <LayoutGroup id="sidebar-items">
            <AnimatePresence>
              {finalMenuItems.map((item, index) => (
                <motion.div 
                  key={item.key} 
                  variants={itemWrapperVariants}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                >
                  <SidebarItem
                    item={item}
                    isActive={[activeKey].includes(item.key as string)}
                    collapsed={collapsed}
                    activeKey={activeKey}
                    index={index}
                    variant={variant}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </LayoutGroup>
        </motion.div>

        {/* {!collapsed && (
          <div className="text-xs text-gray-400 text-center">AM | KM</div>
        )} */}
      </div>
    </Sider>
  );
};
