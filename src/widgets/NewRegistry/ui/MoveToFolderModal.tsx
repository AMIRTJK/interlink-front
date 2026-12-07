import React, { useState } from "react";
import { Modal } from "antd";
import { Folder, Loader2, Search, X } from "lucide-react";
import { useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { CORRESPONDENCE_INVALIDATE_KEYS } from "@shared/config";
import { If } from "@shared/ui";
import { IFolder, IMoveToFolderModalProps } from "../model";
import { useFolderTree } from "../lib/useFolderTree";
import { FolderPickerList } from "./moveToFolderModal/FolderPickerList";

/**
 * У двух API разный контракт: внешняя корреспонденция ждёт одно поле
 * `folder`, внутренняя — `folder_id` для своей папки или `system_folder`
 * (slug) для системной, иначе отвечает 422.
 */
const buildFolderTarget = (folder: IFolder, isInternal: boolean) => {
  if (!isInternal) return { folder: folder.slug || String(folder.id) };
  if (folder.slug) return { system_folder: folder.slug };
  return { folder_id: folder.id };
};

const ModalTitle = () => (
  <div className="flex items-center gap-3">
    <span className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-th-accent-50 text-th-accent-600 dark:bg-th-accent-900/35 dark:text-th-accent-300">
      <Folder size={20} />
    </span>
    <span className="flex flex-col min-w-0">
      <span className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-tight">
        Перемещение документа
      </span>
      <span className="text-xs font-normal text-slate-500 dark:text-slate-400 mt-0.5">
        Выберите целевую папку для перемещения документа
      </span>
    </span>
  </div>
);

/** Модальное окно перемещения письма в папку. */
export const MoveToFolderModal: React.FC<IMoveToFolderModalProps> = ({
  isOpen,
  onClose,
  documentId,
  folders,
  isInternal = true,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<IFolder | null>(null);

  const handleClose = () => {
    setSelectedFolder(null);
    setSearchQuery("");
    onClose();
  };

  const { mutate: moveDocument, isPending } = useMutationQuery({
    url: (data: {
      id: number | string;
      folder: IFolder;
      reg_seq: number | null;
    }) =>
      isInternal
        ? ApiRoutes.INTERNAL_MOVE_FOLDER.replace(":id", String(data.id))
        : ApiRoutes.FOLDER_CORRESPONDENCE.replace(":id", String(data.id)),
    method: "PATCH",
    transformBody: ({ folder, reg_seq }) => ({
      ...buildFolderTarget(folder, isInternal),
      reg_seq,
    }),
    messages: {
      success: "Документ успешно перемещен",
      invalidate: CORRESPONDENCE_INVALIDATE_KEYS,
      onSuccessCb: handleClose,
    },
  });

  const treeData = useFolderTree(folders, searchQuery);

  const handleSelect = (folder: IFolder) => {
    setSelectedFolder((current) => (current?.id === folder.id ? null : folder));
  };

  const handleMove = () => {
    if (!selectedFolder || documentId === null) return;
    moveDocument({
      id: documentId,
      folder: selectedFolder,
      reg_seq: null, // Автоматический режим — сервер сам назначит номер
    });
  };

  const footer = (
    <div className="flex items-center justify-end gap-2 pt-2">
      <button
        type="button"
        onClick={handleClose}
        className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-th-high dark:text-slate-200 dark:hover:bg-th-high transition-colors cursor-pointer"
      >
        Отменить
      </button>
      <button
        type="button"
        onClick={handleMove}
        disabled={!selectedFolder || isPending}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-th-accent-600 hover:bg-th-accent-700 text-white shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-th-accent-600"
      >
        <If is={isPending}>
          <Loader2 size={14} className="animate-spin" />
        </If>
        Переместить документ
      </button>
    </div>
  );

  return (
    <Modal
      open={isOpen}
      onCancel={handleClose}
      title={<ModalTitle />}
      footer={footer}
      centered
      width={480}
    >
      <div className="flex flex-col gap-3 pt-3">
        <div className="flex items-center gap-2 border border-slate-200 dark:border-th-high bg-white dark:bg-th-base rounded-xl px-3 py-2 focus-within:border-th-accent-400 focus-within:ring-2 focus-within:ring-th-accent-500/20 transition-all">
          <Search size={15} className="text-slate-400 flex-shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск целевой папки..."
            aria-label="Поиск целевой папки"
            className="flex-1 min-w-0 text-sm bg-transparent outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
          />
          <If is={searchQuery.length > 0}>
            <button
              type="button"
              aria-label="Очистить поиск"
              onClick={() => setSearchQuery("")}
              className="p-0.5 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <X size={14} />
            </button>
          </If>
        </div>

        <div className="max-h-80 min-h-[160px] overflow-y-auto pr-0.5">
          <FolderPickerList
            nodes={treeData}
            selectedId={selectedFolder?.id ?? null}
            hasSearch={searchQuery.length > 0}
            onSelect={handleSelect}
          />
        </div>
      </div>
    </Modal>
  );
};
