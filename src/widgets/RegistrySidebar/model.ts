
import { MenuProps } from "antd";

export interface IFolder {
  id: number;
  name: string;
  parent_id: number | null;
  sort: number;
}

export interface IFolderDefinition {
  key: string;
  path: string;
  icon: React.ReactNode;
  count?: number;
  slug?: string;
}

/** Пункт бокового меню: системная папка, папка пользователя или «Добавить». */
export interface MenuItem {
  key: string;
  folderName: string;
  /** Разметка svg строкой либо готовый элемент. */
  icon: React.ReactNode;
  label: React.ReactNode;
  path: string;
  parent_id?: number;
  children?: MenuItem[];
  menuActions?: MenuProps["items"];
  count?: number;
  onTitleClick?: (e: React.MouseEvent) => void;
}

export interface IBuildMenuTreeParams {
  folders: IFolder[];
  collapsed: boolean;
  definitions: Record<string, IFolderDefinition>;
  handleEditClick: (folderId: number, currentName: string) => void;
  deleteFolder: (data: { id: number }) => void;
  handleAddClick: (parentId: number | null) => void;
  onNavigate: (path: string) => void;
  isInternal: boolean;
}

export interface IFolderLabelProps {
  folder: IFolder;
  folderPath: string;
  collapsed: boolean;
  definition?: IFolderDefinition;
  menuActions: MenuProps["items"];
  onNavigate: (path: string) => void;
}


