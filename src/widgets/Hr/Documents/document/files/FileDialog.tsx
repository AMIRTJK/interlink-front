import { Download } from "lucide-react";
import { useContext } from "react";
import { cn } from "@shared/lib";
import { HrDialog } from "../../../common";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { formatFileSize } from "../../lib";
import type { IDocumentFile } from "../../model";
import { SheetStoreContext } from "../../store";
import { downloadLocalFile } from "./downloadLocalFile";
import { LocalFilePreview } from "./LocalFilePreview";

interface IProps {
  file: IDocumentFile;
  onClose: () => void;
}

export const FileDialog = ({ file, onClose }: IProps) => {
  const { repository } = useContext(SheetStoreContext);
  return (
    <HrDialog label={file.name} onClose={onClose} className="h-[calc(100dvh-2rem)] max-w-5xl">
      <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-zinc-200 py-3 pl-5 pr-16 dark:border-th-high">
        <div className="min-w-0 flex-1 basis-40">
          <h2 className="truncate text-sm font-semibold">{file.name}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{formatFileSize(file.size)}</p>
        </div>
        <button
          type="button"
          onClick={() => void downloadLocalFile(file, repository)}
          className={cn(SECONDARY_BUTTON_CLASS, "shrink-0")}
        >
          <Download size={14} aria-hidden /> Скачать
        </button>
      </header>
      <div className="min-h-0 flex-1 p-3">
        <LocalFilePreview key={file.id} file={file} />
      </div>
    </HrDialog>
  );
};
