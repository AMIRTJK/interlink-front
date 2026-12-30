import { Maximize2 } from "lucide-react";
import { HrDialog } from "../../../common";
import { SECONDARY_BUTTON_CLASS } from "../../common";
import type { IBlank } from "../model";
import { A4Sheet } from "../sheet";

const PreviewTitle = ({ blank }: { blank: IBlank }) => (
  <div className="min-w-0">
    <h3 className="truncate text-sm font-semibold">{blank.name}</h3>
    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
      Формат A4 · 210 × 297 мм · {blank.isActive ? "Активен" : "Черновик"}
    </p>
  </div>
);

interface IPanelProps {
  blank: IBlank;
  onFullscreen: () => void;
}

export const BlankPreviewPanel = ({ blank, onFullscreen }: IPanelProps) => (
  <aside
    aria-label="Предпросмотр бланка"
    className="sticky top-0 hidden self-start rounded-2xl border border-zinc-200 bg-slate-500/5 p-4 dark:border-th-high/70 xl:block"
  >
    <div className="mb-3 flex items-center justify-between gap-3">
      <PreviewTitle blank={blank} />
      <button
        type="button"
        onClick={onFullscreen}
        className={`${SECONDARY_BUTTON_CLASS} shrink-0`}
      >
        <Maximize2 size={13} aria-hidden />
        Во весь экран
      </button>
    </div>
    {/* Ширина от высоты окна: лист виден целиком без прокрутки. */}
    <div className="mx-auto w-[min(100%,max(15rem,calc((100dvh-17rem)*210/297)))]">
      <A4Sheet blank={blank} />
    </div>
  </aside>
);

interface IDialogProps {
  blank: IBlank;
  onClose: () => void;
}

export const BlankPreviewDialog = ({ blank, onClose }: IDialogProps) => (
  <HrDialog label={`Просмотр: ${blank.name}`} onClose={onClose} size="screen">
    <div className="border-b border-zinc-200 py-3 pl-4 pr-14 dark:border-th-high sm:pl-6">
      <PreviewTitle blank={blank} />
    </div>
    <div
      tabIndex={0}
      role="region"
      aria-label="Лист A4"
      className="min-h-0 flex-1 overflow-y-auto bg-slate-500/10 p-3 outline-th-accent-500 -outline-offset-2 focus-visible:outline-2 sm:p-6"
    >
      <div className="mx-auto w-full max-w-[794px]">
        <A4Sheet blank={blank} />
      </div>
    </div>
  </HrDialog>
);
