import { FileText } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { formatDocumentsCount } from "../../lib";
import type { ISelectedRow } from "../model";

interface IProps {
  row: ISelectedRow;
}

const CHIP_CLASS =
  "flex h-[26px] items-center gap-1.5 rounded-lg border border-slate-300/60 bg-white/75 px-2 text-[11.5px] text-slate-700 dark:border-white/10 dark:bg-th-higher/50 dark:text-slate-200";

/** Несколько документов дела и «+N» — сколько ещё; длинные названия сжимаются. */
export const DocumentChips = ({ row: { documents, preview } }: IProps) => {
  const restCount = documents.length - preview.length;
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {preview.map(({ key, title }) => (
        <Tooltip key={key} title={title}>
          <span className={`${CHIP_CLASS} min-w-0`}>
            <FileText
              size={13}
              className="shrink-0 text-th-accent-600 dark:text-th-accent-400"
              aria-hidden
            />
            <span className="truncate">{title}</span>
          </span>
        </Tooltip>
      ))}
      {restCount > 0 && (
        <Tooltip title={`Ещё ${formatDocumentsCount(restCount)}`}>
          <span className={`${CHIP_CLASS} shrink-0 tabular-nums`}>+{restCount}</span>
        </Tooltip>
      )}
    </span>
  );
};
