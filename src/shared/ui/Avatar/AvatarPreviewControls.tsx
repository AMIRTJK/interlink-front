import { X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Tooltip } from "../Tooltip/ui";

const MIN_SCALE = 0.5;
const MAX_SCALE = 3;
// Просмотр открыт порталом с z-index 99999 — подсказки должны быть выше него.
const TOOLTIP_Z_INDEX = 100001;

const ICON_BUTTON_CLASS =
  "p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer";

interface IProps {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onClose: () => void;
}

export const AvatarPreviewControls = ({
  scale,
  onZoomIn,
  onZoomOut,
  onReset,
  onClose,
}: IProps) => (
  <div
    className="fixed bottom-6 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-2 rounded-2xl border border-white/20 shadow-2xl z-[100000]"
    onClick={(e) => e.stopPropagation()}
  >
    <Tooltip title="Уменьшить" zIndex={TOOLTIP_Z_INDEX}>
      <button
        type="button"
        onClick={onZoomOut}
        disabled={scale <= MIN_SCALE}
        className={ICON_BUTTON_CLASS}
        aria-label="Уменьшить"
      >
        <ZoomOut size={16} />
      </button>
    </Tooltip>
    <Tooltip title="Сбросить масштаб" zIndex={TOOLTIP_Z_INDEX}>
      <button
        type="button"
        onClick={onReset}
        className="px-2 py-1 text-xs font-semibold text-white/90 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
        aria-label="Сбросить масштаб"
      >
        {Math.round(scale * 100)}%
      </button>
    </Tooltip>
    <Tooltip title="Увеличить" zIndex={TOOLTIP_Z_INDEX}>
      <button
        type="button"
        onClick={onZoomIn}
        disabled={scale >= MAX_SCALE}
        className={ICON_BUTTON_CLASS}
        aria-label="Увеличить"
      >
        <ZoomIn size={16} />
      </button>
    </Tooltip>
    <div className="w-px h-4 bg-white/20 mx-0.5" />
    <Tooltip title="Сбросить" zIndex={TOOLTIP_Z_INDEX}>
      <button
        type="button"
        onClick={onReset}
        className="p-1.5 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        aria-label="Сбросить"
      >
        <RotateCcw size={15} />
      </button>
    </Tooltip>
    <Tooltip title="Закрыть" zIndex={TOOLTIP_Z_INDEX}>
      <button
        type="button"
        onClick={onClose}
        className="p-1.5 rounded-xl text-white/80 hover:text-red-400 hover:bg-white/10 transition-colors cursor-pointer ml-1"
        aria-label="Закрыть"
      >
        <X size={16} />
      </button>
    </Tooltip>
  </div>
);
