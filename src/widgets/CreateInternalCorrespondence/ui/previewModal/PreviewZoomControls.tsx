import type { ChangeEvent, KeyboardEvent } from "react";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { Tooltip } from "@shared/ui";

interface IProps {
  scaleInput: string;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomToFit: () => void;
  onScaleChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onScaleFocus: () => void;
  onScaleBlur: () => void;
  onScaleKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
}

export const PreviewZoomControls = ({
  scaleInput,
  onZoomIn,
  onZoomOut,
  onZoomToFit,
  onScaleChange,
  onScaleFocus,
  onScaleBlur,
  onScaleKeyDown,
}: IProps) => (
  <div className="hidden sm:flex items-center gap-1 bg-th-high border border-th-higher rounded-xl px-1 py-1">
    <Tooltip title="Уменьшить">
      <button
        onClick={onZoomOut}
        className="p-1.5 rounded-lg text-slate-200 hover:bg-th-higher transition-colors"
        aria-label="Уменьшить"
      >
        <ZoomOut size={15} />
      </button>
    </Tooltip>
    <input
      type="text"
      value={scaleInput}
      onChange={onScaleChange}
      onFocus={onScaleFocus}
      onBlur={onScaleBlur}
      onKeyDown={onScaleKeyDown}
      className="w-12 bg-transparent text-slate-200 text-xs font-semibold text-center outline-none border-none focus:bg-th-higher focus:ring-1 focus:ring-slate-500 rounded px-0.5 transition-colors"
    />
    <Tooltip title="Увеличить">
      <button
        onClick={onZoomIn}
        className="p-1.5 rounded-lg text-slate-200 hover:bg-th-higher transition-colors"
        aria-label="Увеличить"
      >
        <ZoomIn size={15} />
      </button>
    </Tooltip>
    <div className="w-px h-4 bg-th-higher mx-1" />
    <Tooltip title="Подогнать под размер экрана">
      <button
        type="button"
        aria-label="Подогнать под размер экрана"
        onClick={onZoomToFit}
        className="p-1.5 rounded-lg text-slate-200 hover:bg-th-higher hover:text-white transition-colors flex items-center gap-1 text-xs font-semibold"
      >
        <Maximize2 size={14} />
        <span className="hidden md:inline">По размеру</span>
      </button>
    </Tooltip>
  </div>
);
