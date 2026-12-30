import { FileWarning, Paperclip } from "lucide-react";
import { cn } from "@shared/lib";
import { getExpiryWarning } from "../../../EmployeePage/documentModel";
import type { IDocumentItem } from "../../model";
import { getStatusMeta } from "../lib";

interface IProps {
  item: IDocumentItem;
  /** Имя файла уже показано рядом: число файлов не нужно. */
  isFilesHidden?: boolean;
  className?: string;
}

const CHIP_CLASS =
  "inline-flex min-w-0 max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold";

/** Статус, предупреждение о сроке и файлы документа. */
export const DocumentMarks = ({ item, isFilesHidden, className }: IProps) => {
  const status = getStatusMeta(item);
  // Срок аннулированного документа уже ничего не значит.
  const expiry = item.status === "cancelled" ? null : getExpiryWarning(item.expiresAt);
  const isFileMissing = item.format === "files" && item.filesCount === 0;
  const hasFiles = item.filesCount > 0 && !isFilesHidden;
  if (!status && !expiry && !isFileMissing && !hasFiles) return null;

  return (
    <p className={cn("flex min-w-0 flex-wrap gap-1.5", className)}>
      {status && (
        <span className={cn(CHIP_CLASS, status.chip)}>
          <span className="truncate">{status.label}</span>
        </span>
      )}
      {expiry && <span className={cn(CHIP_CLASS, expiry.chip)}>{expiry.label}</span>}
      {isFileMissing && (
        <span
          className={cn(
            CHIP_CLASS,
            "bg-amber-100 text-amber-800 dark:bg-amber-900/35 dark:text-amber-300",
          )}
        >
          <FileWarning size={12} className="shrink-0" aria-hidden /> Файл не загружен
        </span>
      )}
      {hasFiles && (
        <span
          className={cn(
            CHIP_CLASS,
            "bg-slate-500/10 text-slate-600 dark:text-slate-300",
          )}
        >
          <Paperclip size={11} className="shrink-0" aria-hidden /> Файлов: {item.filesCount}
        </span>
      )}
    </p>
  );
};
