import { Copy, Ellipsis, FileDown, FolderInput, Pencil, Trash2 } from "lucide-react";
import { ActionsMenu } from "@shared/ui";
import { TEXTS } from "../../texts";
import { IconButton } from "../common/IconButton";

const ICON_SIZE = 16;

export interface IPageMenuProps {
  /** Пустую новую страницу некуда перемещать и нечего копировать. */
  isBlank: boolean;
  canMove: boolean;
  onRename: () => void;
  onMove: () => void;
  onDuplicate: () => void;
  onExport: () => void;
  onDelete: () => void;
}

export const PageMenu = ({
  isBlank,
  canMove,
  onRename,
  onMove,
  onDuplicate,
  onExport,
  onDelete,
}: IPageMenuProps) => (
  <ActionsMenu
    items={[
      { key: "rename", icon: <Pencil size={ICON_SIZE} />, label: TEXTS.rename, onClick: onRename },
      {
        key: "move",
        icon: <FolderInput size={ICON_SIZE} />,
        label: TEXTS.move,
        disabled: isBlank || !canMove,
        onClick: onMove,
      },
      {
        key: "duplicate",
        icon: <Copy size={ICON_SIZE} />,
        label: TEXTS.duplicate,
        disabled: isBlank,
        onClick: onDuplicate,
      },
      {
        key: "export",
        icon: <FileDown size={ICON_SIZE} />,
        label: TEXTS.exportPage,
        disabled: isBlank,
        onClick: onExport,
      },
      { type: "divider" },
      {
        key: "delete",
        icon: <Trash2 size={ICON_SIZE} />,
        label: TEXTS.deletePage,
        danger: true,
        onClick: onDelete,
      },
    ]}
  >
    <IconButton label={TEXTS.pageActions} Icon={Ellipsis} />
  </ActionsMenu>
);
