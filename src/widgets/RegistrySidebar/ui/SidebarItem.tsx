import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MenuItem } from "../model";
import { cn } from "@shared/lib/utils";
import { useLocation } from "react-router-dom";
import { useTabs } from "@shared/lib/hooks";
import { Tooltip } from "@shared/ui";
import { RightOutlined } from "@ant-design/icons";

interface SidebarItemProps {
  item: MenuItem;
  isActive: boolean;
  depth?: number;
  collapsed?: boolean;
  activeKey?: string | number;
  index?: number;
  variant?: "horizontal" | "vertical";
}

const rowVariants = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5,
      ease: [0.23, 1, 0.32, 1],
    },
  },
} as const;

const contentVariants = {
  hidden: { opacity: 0, x: -15 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: 0.4,
      ease: [0.23, 1, 0.32, 1],
    }
  },
} as const;

const hasActiveDescendant = (
  items?: MenuItem[],
  activeKey?: string | number,
  currentDepth = 0,
): boolean => {
  if (!items || currentDepth > 10) return false;
  return items.some(
    (child) =>
      child.key === activeKey ||
      hasActiveDescendant(child.children, activeKey, currentDepth + 1),
  );
};

export const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  isActive,
  depth = 0,
  collapsed = false,
  variant = "vertical",
  activeKey,
}) => {
  const hasActiveChild = hasActiveDescendant(item.children, activeKey);
  const [isExpanded, setIsExpanded] = useState(hasActiveChild);
  const [prevActiveKey, setPrevActiveKey] = useState(activeKey);
  const [prevChildren, setPrevChildren] = useState(item.children);

  if (activeKey !== prevActiveKey || item.children !== prevChildren) {
    setPrevActiveKey(activeKey);
    setPrevChildren(item.children);
    if (hasActiveChild) setIsExpanded(true);
  }
  const { addTab, tabMode } = useTabs();
  const { pathname } = useLocation();

  useEffect(() => {
    if (isActive && tabMode === "on") {
      const tabLabel = typeof item.folderName === "string" 
        ? item.folderName 
        : typeof item.label === "string" 
          ? item.label 
          : "Раздел";

      addTab({
        key: pathname,
        path: pathname,
        label: tabLabel,
      });
    }
  }, [isActive, tabMode, pathname, item.folderName, item.label, addTab]);

  
  const toggleOpen = (e: React.MouseEvent) => {
    if (collapsed) return; 
    if (item.children && item.children.length > 0) {
      e.stopPropagation();
      setIsExpanded(!isExpanded);
    }
  };
  const hasChildren = item.children && item.children.length > 0;
  const isSelected = isActive;
  const isCollapsedMode = collapsed && depth === 0;
  // Главный пункт выделяется заливкой цветом темы (как активная вкладка профиля),
  // вложенные папки — мягкой подсветкой, чтобы не спорить с ним.
  const isTopLevel = depth === 0;

  const content = (
      <motion.div
        variants={rowVariants}
        initial="visible"
        className={cn(
          "flex items-center group focus:outline-none! active:outline-none! border border-transparent rounded-2xl cursor-pointer relative isolate select-none px-3 py-2",
          variant === "vertical" ? "w-full" : "max-w-[180px]",
          isCollapsedMode ? "justify-center px-0" : "gap-1",
          isSelected
            ? isTopLevel
              ? "text-white!"
              : "text-th-accent-700! dark:text-th-accent-300!"
            : "text-gray-600! dark:text-slate-300! hover:text-th-accent-600! dark:hover:text-th-accent-300! hover:bg-th-accent-500/8 dark:hover:bg-white/6 transition-colors duration-200",
          item.folderName === "Создать новую папку" && "opacity-80"
        )}
        onClick={(e) => {
             item.onTitleClick?.(e);
        }}
        style={{ paddingLeft: (!isCollapsedMode && depth > 0) ? `${depth * 16}px` : undefined }}
      >
        {isSelected && (
          <motion.div
            layoutId="active-pill"
            className={cn(
               "absolute",
               isCollapsedMode
                 ? "w-10 h-10 left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 rounded-full! bg-th-accent-600! shadow-md shadow-th-accent-600/25"
                 : "inset-0 rounded-2xl",
               !isCollapsedMode && (isTopLevel
                 ? "bg-th-accent-600! shadow-md shadow-th-accent-600/25"
                 : "bg-th-accent-500/15! border border-th-accent-500/30!")
            )}
            transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
            style={{ zIndex: -1 }}
          />
        )}
        <motion.div
          variants={contentVariants}
          className={cn(
            "shrink-0! flex items-center justify-center w-8 h-8 transition-all duration-300 [&_svg_path]:stroke-current!",
            isSelected && !isCollapsedMode && "rounded-xl",
            isSelected && !isCollapsedMode && (isTopLevel ? "bg-white/15" : "bg-th-accent-50 dark:bg-th-accent-950/50"),
            isSelected
              ? isTopLevel
                ? "text-white!"
                : "text-th-accent-600! dark:text-th-accent-300!"
              : cn(
                  "group-hover:text-th-accent-600!",
                  depth === 0 ? "text-th-accent-500!" :
                  depth === 1 ? "text-th-accent-500!" :
                  depth === 2 ? "text-violet-500!" :
                  depth === 3 ? "text-pink-500!" :
                  depth === 4 ? "text-orange-500!" :
                  "text-teal-500!"
                )
          )}
        >
          {typeof item.icon === 'string' ? (
            <span 
              className="flex items-center justify-center w-5 h-5"
              dangerouslySetInnerHTML={{ __html: item.icon }}
            />
          ) : (
            item.icon
          )}
        </motion.div>
        
        {!isCollapsedMode && (
         <div className="flex-1 flex items-center justify-between min-w-0">
           <motion.div variants={contentVariants} className={cn(
             "flex-1 text-xs font-medium tracking-wide whitespace-nowrap transition-all duration-300",
             isSelected ? "font-semibold" : ""
           )}>
              {item.label}
           </motion.div>
         
           {hasChildren && (
             <motion.div
               variants={contentVariants}
               onClick={toggleOpen}
               className={cn(
                 "transition-colors duration-200 cursor-pointer p-1 rounded-full hover:bg-black/5 ml-2",
                 isSelected ? "text-purple-600!" : "text-gray-400 dark:text-slate-500"
               )}
             >
                <motion.div
                    animate={{ rotate: isExpanded ? 90 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                   <RightOutlined className="w-3.5 h-3.5" />
                 </motion.div>
             </motion.div>
           )}
         </div>
        )}
      </motion.div>
  );

  return (
    <motion.div 
      variants={rowVariants}
      initial="visible"
      animate="visible"
      className="select-none"
    >
       {isCollapsedMode ? (
           <Tooltip title={item.label} placement="right">
               {content}
           </Tooltip>
       ) : (
           content
       )}

        <motion.div
         animate={{ 
           height: isExpanded ? "auto" : 0,
           opacity: isExpanded ? 1 : 0,
         }}
         initial={false}
         transition={{ duration: 0.3, ease: "easeInOut" }}
         className="overflow-hidden"
       >
         {isExpanded && item.children && (
           <div className="flex flex-col gap-1 mt-1">
             {item.children.map((child: MenuItem, idx: number) => (
               <SidebarItem
                 key={child.key || `sub-${idx}`}
                 item={child}
                 isActive={activeKey === child.key}
                 depth={depth + 1}
                 collapsed={collapsed}
                 activeKey={activeKey}
                 variant={variant}
               />
             ))}
           </div>
         )}
       </motion.div>
    </motion.div>
  );
};
