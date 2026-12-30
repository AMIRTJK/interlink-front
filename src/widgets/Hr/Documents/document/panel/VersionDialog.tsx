import { RotateCcw } from "lucide-react";
import { EDITOR_SURFACE_CLASS } from "@entities/correspondence";
import { cn, sanitizeHtml } from "@shared/lib";
import { HrDialog } from "../../../common";
import { MARGIN_PX } from "../../../A4Editor";
import { PRIMARY_BUTTON_CLASS } from "../../../Settings/common";
import type { IDocumentVersion } from "../../model";
import { formatMoment } from "../lib";

interface IProps {
  version: IDocumentVersion;
  /** Не передан — вернуть текст нельзя: документ не черновик или версия текущая. */
  onRestore?: () => void;
  onClose: () => void;
}

/** Текст версии сплошной полосой, без деления на листы. */
export const VersionDialog = ({ version, onRestore, onClose }: IProps) => {
  const { index, savedAt, author, content } = version;
  return (
    <HrDialog
      label={`Версия ${index}`}
      onClose={onClose}
      className="h-[calc(100dvh-2rem)] max-w-[900px]"
    >
      <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-zinc-200 py-3 pl-5 pr-16 dark:border-th-high">
        <div className="min-w-0 flex-1 basis-40">
          <h2 className="text-sm font-semibold">Версия {index}</h2>
          <p className="wrap-anywhere text-xs text-slate-600 dark:text-slate-300">
            {author} · {formatMoment(savedAt)}
          </p>
        </div>
        {onRestore && (
          <button type="button" onClick={onRestore} className={PRIMARY_BUTTON_CLASS}>
            <RotateCcw size={15} aria-hidden /> Вернуть этот текст
          </button>
        )}
      </header>
      <div
        tabIndex={0}
        role="region"
        aria-label={`Текст версии ${index}`}
        className="min-h-0 flex-1 overflow-auto bg-slate-500/10 p-3 -outline-offset-2 outline-th-accent-500 focus-visible:outline-2 sm:p-6"
      >
        <div
          className="hr-a4-doc ui-doc-paper mx-auto w-full max-w-[794px] bg-white shadow-md"
          style={{ padding: `min(${MARGIN_PX[content.margins]}px, 8%)` }}
        >
          <div
            className={cn(EDITOR_SURFACE_CLASS, "whitespace-pre-wrap")}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(content.html) }}
          />
        </div>
      </div>
    </HrDialog>
  );
};
