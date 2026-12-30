import { CircleAlert, LoaderCircle, RotateCw, X } from "lucide-react";
import { cn } from "@shared/lib";
import { IconButton } from "../../../Settings/common";
import { formatFileSize } from "../../lib";
import type { IUpload } from "./useFileUploads";

interface IProps {
  upload: IUpload;
  onRetry: () => void;
  onDismiss: () => void;
}

export const UploadRow = ({ upload, onRetry, onDismiss }: IProps) => {
  const { file, status, error, canRetry } = upload;
  const isFailed = status === "failed";
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-dashed p-2.5",
        isFailed
          ? "border-rose-300 dark:border-rose-800/70"
          : "border-zinc-300 dark:border-th-higher",
      )}
    >
      {isFailed ? (
        <CircleAlert size={18} className="shrink-0 text-rose-600 dark:text-rose-400" aria-hidden />
      ) : (
        <LoaderCircle
          size={18}
          className={cn(
            "shrink-0 text-th-accent-600 dark:text-th-accent-400",
            status === "saving" && "animate-spin motion-reduce:animate-none",
          )}
          aria-hidden
        />
      )}
      <div className="min-w-0 flex-1" role={isFailed ? "alert" : "status"}>
        <p className="truncate text-[13px] font-medium text-slate-800 dark:text-slate-100">
          {file.name}
        </p>
        <p
          className={cn(
            "wrap-anywhere text-xs",
            isFailed ? "text-rose-600 dark:text-rose-400" : "text-slate-500 dark:text-slate-400",
          )}
        >
          {isFailed
            ? error
            : `${status === "saving" ? "Загружается" : "Ждёт очереди"} · ${formatFileSize(file.size)}`}
        </p>
      </div>
      {isFailed && (
        <div className="flex shrink-0">
          {canRetry && (
            <IconButton label="Повторить" icon={<RotateCw size={15} />} onClick={onRetry} />
          )}
          <IconButton label="Убрать из списка" icon={<X size={15} />} onClick={onDismiss} />
        </div>
      )}
    </li>
  );
};
