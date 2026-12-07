import { MenuProps } from "antd";
import { FolderPlus, Pencil, Trash2 } from "lucide-react";
import { MAX_FOLDER_DEPTH } from "./constants";

interface IProps {
  folderId: number;
  folderName: string;
  depth: number;
  handleEditClick: (folderId: number, currentName: string) => void;
  handleAddClick: (parentId: number | null) => void;
  deleteFolder: (data: { id: number }) => void;
}

const MENU_ICON_SIZE = 16;

/**
 * Сборка экшенов меню папки
 */
export const createFolderMenuActions = ({
  folderId,
  folderName,
  depth,
  handleEditClick,
  handleAddClick,
  deleteFolder,
}: IProps): MenuProps["items"] => {
  const menuActions: MenuProps["items"] = [];

  menuActions.push({
    key: "edit",
    label: "Редактировать",
    icon: <Pencil size={MENU_ICON_SIZE} />,
    onClick: (e) => {
      e.domEvent.stopPropagation();
      handleEditClick(folderId, folderName);
    },
  });

  if (depth < MAX_FOLDER_DEPTH) {
    menuActions.push({
      key: "create-sub",
      label: "Создать папку",
      icon: <FolderPlus size={MENU_ICON_SIZE} />,
      onClick: (e) => {
        e.domEvent.stopPropagation();
        handleAddClick(folderId);
      },
    });
  }

  menuActions.push({ type: "divider" });

  menuActions.push({
    key: "delete",
    label: "Удалить",
    danger: true,
    icon: <Trash2 size={MENU_ICON_SIZE} />,
    onClick: (e) => {
      e.domEvent.stopPropagation();
      deleteFolder({ id: folderId });
    },
  });

  return menuActions;
};
