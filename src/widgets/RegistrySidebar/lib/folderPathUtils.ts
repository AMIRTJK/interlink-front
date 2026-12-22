import { ROUTES, SYSTEM_FOLDERS } from "./constants";
import { IFolder, IFolderDefinition } from "../model";

/**
 * Поиск родительской системной папки вверх по дереву
 */
export const getRootSystemFolder = (
  folderId: number,
  folders: IFolder[],
): string | null => {
  const findParent = (id: number): string | null => {
    const currentFolder = folders.find((f) => f.id === id);
    if (!currentFolder) return null;

    if (
      currentFolder.name === SYSTEM_FOLDERS.INCOMING ||
      currentFolder.name === SYSTEM_FOLDERS.OUTGOING
    ) {
      return currentFolder.name;
    }

    if (currentFolder.parent_id) {
      return findParent(currentFolder.parent_id);
    }

    return null;
  };

  return findParent(folderId);
};

/**
 * Путь навигации для папки
 */
export const buildFolderPath = (
  folder: IFolder,
  folders: IFolder[],
  definitions: Record<string, IFolderDefinition>,
  definition?: { path: string },
  isInternal?: boolean,
): string => {
  if (definition?.path) {
    return definition.path;
  }

  if (isInternal && folder.id) {
    return `/modules/correspondence/internal/folder/${folder.id}`;
  }

  if (folder.id) {
    const rootFolderName = getRootSystemFolder(folder.id, folders);

    if (rootFolderName && definitions[rootFolderName]) {
      const basePath = definitions[rootFolderName].path;
      return `${basePath}?folder_id=${folder.id}`;
    }
  }

  const baseRoute = isInternal
    ? ROUTES.CORRESPONDENCE_INTERNAL_INCOMING
    : ROUTES.CORRESPONDENCE_BASE;

  return `${baseRoute}?folder_id=${folder.id}`;
};

const INTERNAL_FOLDER_PATH = /\/internal\/folder\/(\d+)/;
const FOLDER_ID_PARAM = "folder_id";

/**
 * Папка, открытая сейчас: во внутренней почте она в пути
 * (`/internal/folder/:id`), во внешней — в `?folder_id=`.
 */
export const getOpenFolderId = (
  pathname: string,
  search: string,
): number | null => {
  const raw =
    pathname.match(INTERNAL_FOLDER_PATH)?.[1] ??
    new URLSearchParams(search).get(FOLDER_ID_PARAM);
  const id = raw == null ? NaN : Number(raw);
  return Number.isFinite(id) ? id : null;
};

/** Папка `folderId` — это `rootId` или вложена в неё на любую глубину. */
export const isFolderInside = (
  folderId: number,
  rootId: number,
  folders: IFolder[],
): boolean => {
  const visited = new Set<number>();
  let currentId: number | null = folderId;

  while (currentId != null && !visited.has(currentId)) {
    if (currentId === rootId) return true;
    visited.add(currentId);
    currentId = folders.find((f) => f.id === currentId)?.parent_id ?? null;
  }
  return false;
};

/**
 * Куда уйти со страницы удалённой папки: во внутренней почте — во «Входящие»,
 * во внешней — на ту же системную папку, но без `?folder_id`.
 */
export const buildPathWithoutFolder = (pathname: string, search: string) => {
  if (INTERNAL_FOLDER_PATH.test(pathname)) {
    return ROUTES.CORRESPONDENCE_INTERNAL_INCOMING;
  }
  const params = new URLSearchParams(search);
  params.delete(FOLDER_ID_PARAM);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
};

export const canHaveSubfolders = (folderName: string): boolean => {
  return (
    folderName === SYSTEM_FOLDERS.INCOMING ||
    folderName === SYSTEM_FOLDERS.OUTGOING
  );
};
