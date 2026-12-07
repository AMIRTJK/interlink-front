import { Check, Folder, FolderOpen, FolderX } from "lucide-react";
import { cn } from "@shared/lib";
import type { IFolder } from "../../model";
import type { TFolderTreeNode } from "../../lib/useFolderTree";

const ROW_BASE_PADDING = 12;
const DEPTH_INDENT = 20;

interface IProps {
  nodes: TFolderTreeNode[];
  selectedId: number | null;
  hasSearch: boolean;
  onSelect: (folder: IFolder) => void;
}

interface IRowsProps {
  nodes: TFolderTreeNode[];
  depth: number;
  selectedId: number | null;
  onSelect: (folder: IFolder) => void;
}

const FolderRows = ({ nodes, depth, selectedId, onSelect }: IRowsProps) => (
  <>
    {nodes.map((node) => {
      const isSelected = node.folder.id === selectedId;
      const Icon = isSelected ? FolderOpen : Folder;

      return (
        <div key={node.key} className="flex flex-col gap-1">
          <button
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(node.folder)}
            style={{ paddingLeft: ROW_BASE_PADDING + depth * DEPTH_INDENT }}
            className={cn(
              "w-full flex items-center gap-2.5 pr-3 py-2 rounded-xl border text-left text-sm transition-colors cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-th-accent-500/30",
              isSelected
                ? "border-th-accent-200 bg-th-accent-50 text-th-accent-700 dark:border-th-accent-800/50 dark:bg-th-accent-900/35 dark:text-th-accent-300"
                : "border-transparent text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-th-high/60",
            )}
          >
            <Icon
              size={16}
              className={cn(
                "flex-shrink-0",
                isSelected
                  ? "text-th-accent-600 dark:text-th-accent-400"
                  : "text-slate-400",
              )}
            />
            <span className="flex-1 min-w-0 truncate font-medium">
              {node.title}
            </span>
            {isSelected && (
              <Check
                size={15}
                className="flex-shrink-0 text-th-accent-600 dark:text-th-accent-400"
              />
            )}
          </button>
          {node.children.length > 0 && (
            <FolderRows
              nodes={node.children}
              depth={depth + 1}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          )}
        </div>
      );
    })}
  </>
);

/** Список папок с вложенностью отступом; все ветки раскрыты, как раньше в Tree. */
export const FolderPickerList = ({
  nodes,
  selectedId,
  hasSearch,
  onSelect,
}: IProps) => {
  if (nodes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <span className="w-12 h-12 rounded-full flex items-center justify-center bg-th-accent-50 text-th-accent-600 border border-th-accent-100 dark:bg-th-accent-900/35 dark:text-th-accent-300 dark:border-th-accent-800/50">
          <FolderX size={22} strokeWidth={1.75} />
        </span>
        <div>
          <p className="m-0 text-sm font-semibold text-slate-800 dark:text-slate-100">
            Папки не найдены
          </p>
          <p className="m-0 mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hasSearch
              ? "Попробуйте изменить запрос."
              : "Создайте папку в боковой панели реестра."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <FolderRows
        nodes={nodes}
        depth={0}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    </div>
  );
};
