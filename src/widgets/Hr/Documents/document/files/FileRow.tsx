import { Download, FileImage, FileText, Trash2 } from "lucide-react";
import { useContext } from "react";
import { cn } from "@shared/lib";
import { IconButton } from "../../../Settings/common";
import { formatFileSize } from "../../lib";
import type { IDocumentFile } from "../../model";
import { SheetStoreContext } from "../../store";
import { getPreviewMime } from "../lib";
import { downloadLocalFile } from "./downloadLocalFile";

interface IProps {
  file: IDocumentFile;
  /** Не передан — выбирать нечего, нажатие открывает просмотр. */
  isSelected?: boolean;
  onOpen: () => void;
  onRemove?: () => void;
}

export const FileRow = ({ file, isSelected, onOpen, onRemove }: IProps) => {
  const { repository } = useContext(SheetStoreContext);
  const Icon = getPreviewMime(file.name, file.mime) === "application/pdf" ? FileText : FileImage;
  return (
    <li
      className={cn(
        "flex items-center rounded-2xl border pr-1.5 transition-colors",
        isSelected
          ? "border-th-accent-400 bg-th-accent-500/10 dark:border-th-accent-500/60"
          : "border-zinc-200 hover:border-th-accent-500/40 dark:border-th-high",
      )}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-pressed={isSelected}
        aria-label={`Открыть «${file.name}»`}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-left outline-th-accent-500 focus-visible:outline-2"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-th-accent-500/10 text-th-accent-700 dark:text-th-accent-400">
          <Icon size={16} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 wrap-anywhere text-[13px] font-medium leading-snug text-slate-800 dark:text-slate-100">
            {file.name}
          </span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            {formatFileSize(file.size)}
          </span>
        </span>
      </button>
      <IconButton
        label="Скачать"
        icon={<Download size={15} />}
        onClick={() => void downloadLocalFile(file, repository)}
      />
      {onRemove && (
        <IconButton label="Удалить" icon={<Trash2 size={15} />} onClick={onRemove} isDanger />
      )}
    </li>
  );
};
