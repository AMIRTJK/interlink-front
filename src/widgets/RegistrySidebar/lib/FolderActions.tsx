import React from "react";
import { MenuProps } from "antd";
import { MoreVertical } from "lucide-react";
import { ActionsMenu } from "@shared/ui";

interface IProps {
  menuActions: MenuProps["items"];
  collapsed: boolean;
}

export const FolderActions: React.FC<IProps> = ({ menuActions, collapsed }) => {
  if (collapsed || !menuActions || menuActions.length === 0) {
    return null;
  }

  return (
    <ActionsMenu items={menuActions}>
      <button
        type="button"
        aria-label="Действия с папкой"
        onClick={(e) => e.stopPropagation()}
        className="p-1 rounded-md text-current opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition-[opacity,background-color] cursor-pointer"
      >
        <MoreVertical size={16} />
      </button>
    </ActionsMenu>
  );
};
