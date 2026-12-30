import { useState } from "react";
import { Download, Paperclip } from "lucide-react";
import { Link } from "react-router-dom";
import { Tooltip } from "@shared/ui";
import { getDistinctTypeName } from "../../Documents/folder/lib";
import { DocumentMarks } from "../../Documents/folder/ui/DocumentMarks";
import type { IDocumentItem } from "../../Documents/model";
import { getDocumentPath } from "../../Documents/paths";
import { downloadHrDocument } from "../api/downloadHrDocument";
import { formatDay } from "../documentModel";
import { DocumentExpiry } from "./DocumentExpiry";

/** Вкладка открывается и в окне быстрого просмотра (z-9998). */
const TOOLTIP_Z_INDEX = 10000;

export const DocumentRow = ({ item }: { item: IDocumentItem }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const { title, number, server } = item;
  const typeName = getDistinctTypeName(item);
  const fileName = server?.original_name;
  const fileSize = server?.size_human;

  const handleDownload = async () => {
    if (!server) return;
    setIsDownloading(true);
    await downloadHrDocument(server);
    setIsDownloading(false);
  };

  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="wrap-anywhere text-sm font-semibold">
            <Link
              to={getDocumentPath(item.employeeId, item.key)}
              className="rounded-sm text-slate-800 outline-offset-2 outline-th-accent-500 transition-colors hover:text-th-accent-600 focus-visible:outline-2 dark:text-slate-100 dark:hover:text-th-accent-400"
            >
              {title}
            </Link>
          </p>
          {typeName && (
            <p className="mt-0.5 wrap-anywhere text-xs text-slate-500 dark:text-slate-400">
              {typeName}
            </p>
          )}
          {number && (
            <p className="mt-0.5 wrap-anywhere text-xs text-slate-600 dark:text-slate-300">
              Номер: {number}
            </p>
          )}
          <DocumentMarks item={item} isFilesHidden={Boolean(fileName)} className="mt-1.5" />
          {fileName && (
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Paperclip size={13} className="mt-px shrink-0" aria-hidden />
              <span className="min-w-0 wrap-anywhere">
                {fileName}
                {fileSize && <span className="whitespace-nowrap"> · {fileSize}</span>}
              </span>
            </p>
          )}
        </div>
        <div className="flex min-h-8 shrink-0 items-center gap-1">
          <p className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            <span className="sr-only sm:not-sr-only">{server ? "Выдан" : "Создан"} </span>
            {formatDay(item.issuedAt)}
          </p>
          {server && (
            <Tooltip title="Скачать" zIndex={TOOLTIP_Z_INDEX}>
              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                aria-label={`Скачать «${title}»`}
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-slate-500 outline-th-accent-500 transition-colors hover:bg-slate-500/10 hover:text-th-accent-600 focus-visible:outline-2 disabled:cursor-default disabled:opacity-50 dark:text-slate-400 dark:hover:text-th-accent-400"
              >
                <Download size={16} />
              </button>
            </Tooltip>
          )}
        </div>
      </div>
      <DocumentExpiry item={item} />
    </li>
  );
};
