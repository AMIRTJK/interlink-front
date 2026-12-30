import { Download, FileText } from "lucide-react";
import type { IHrOrderAttachment } from "@entities/hr";
import { formatFileSize } from "../../../Documents/lib";

export const OrderAttachments = ({ attachments }: { attachments: IHrOrderAttachment[] }) => (
  <div>
    <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Вложения</h2>
    {attachments.length === 0 ? (
      <p className="mt-2 text-[13px] text-slate-600 dark:text-slate-300">Вложений нет</p>
    ) : (
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {attachments.map(({ id, original_name, size, download_url }) => (
          <li key={id} className="min-w-0">
            <a
              href={download_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-2xl border border-zinc-200 px-3 py-2 outline-th-accent-500 transition-colors hover:border-th-accent-500/50 focus-visible:outline-2 dark:border-th-high"
            >
              <FileText
                size={16}
                className="shrink-0 text-th-accent-600 dark:text-th-accent-400"
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 wrap-anywhere text-[13px] font-medium text-slate-800 dark:text-slate-100">
                  {original_name}
                </span>
                {size > 0 && (
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {formatFileSize(size)}
                  </span>
                )}
              </span>
              <Download size={15} className="shrink-0 text-slate-500 dark:text-slate-400" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    )}
  </div>
);
