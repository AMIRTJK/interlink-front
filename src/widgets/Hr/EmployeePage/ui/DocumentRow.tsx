import { useState } from "react";
import { Download, Paperclip } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { downloadHrDocument } from "../api/downloadHrDocument";
import {
  formatDay,
  getDocumentStatus,
  getExpiryWarning,
  type IEmployeeDocument,
} from "../documentModel";
import { DocumentExpiry } from "./DocumentExpiry";

interface IProps {
  document: IEmployeeDocument;
  onSaved: () => Promise<unknown>;
}

const CHIP_CLASS =
  "inline-flex max-w-full items-center rounded-full px-2 py-0.5 text-[11px] font-semibold";

export const DocumentRow = ({ document, onSaved }: IProps) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const { title, type, number, status, original_name: fileName, size_human: fileSize } = document;
  const name = title || fileName || "Без названия";
  const statusMeta = status ? getDocumentStatus(status) : null;
  const expiryWarning = getExpiryWarning(document.expires_at);

  const handleDownload = async () => {
    setIsDownloading(true);
    await downloadHrDocument(document);
    setIsDownloading(false);
  };

  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
            {name}
          </p>
          <p className="mt-0.5 break-words text-xs text-slate-500 dark:text-slate-400">
            {type || "—"}
          </p>
          {Boolean(number) && (
            <p className="mt-0.5 break-words text-xs text-slate-600 dark:text-slate-300">
              Номер: {number}
            </p>
          )}
          {(statusMeta || expiryWarning) && (
            <p className="mt-1.5 flex flex-wrap gap-1.5">
              {statusMeta && (
                <span className={cn(CHIP_CLASS, statusMeta.chip)}>
                  <span className="truncate">{statusMeta.label}</span>
                </span>
              )}
              {expiryWarning && (
                <span className={cn(CHIP_CLASS, expiryWarning.chip)}>{expiryWarning.label}</span>
              )}
            </p>
          )}
          {fileName && (
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Paperclip size={13} className="mt-px shrink-0" aria-hidden />
              <span className="min-w-0 break-words">
                {fileName}
                {fileSize && <span className="whitespace-nowrap"> · {fileSize}</span>}
              </span>
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <p className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            <span className="sr-only sm:not-sr-only">Выдан </span>
            {formatDay(document.issued_at)}
          </p>
          <Tooltip title="Скачать">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              aria-label={`Скачать «${name}»`}
              className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-500 outline-th-accent-500 transition-colors hover:bg-slate-500/10 hover:text-th-accent-600 focus-visible:outline-2 disabled:cursor-default disabled:opacity-50 dark:text-slate-400 dark:hover:text-th-accent-400"
            >
              <Download size={16} />
            </button>
          </Tooltip>
        </div>
      </div>
      <DocumentExpiry document={document} onSaved={onSaved} />
    </li>
  );
};
