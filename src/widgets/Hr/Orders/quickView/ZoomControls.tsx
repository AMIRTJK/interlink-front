import { ZoomIn, ZoomOut } from "lucide-react";
import { IconButton } from "../../Settings/common";

interface IProps {
  scale: number;
  /** Не передано — дальше уменьшать или увеличивать некуда. */
  onZoomOut?: () => void;
  onZoomIn?: () => void;
}

export const ZoomControls = ({ scale, onZoomOut, onZoomIn }: IProps) => (
  <div role="group" aria-label="Масштаб листа" className="flex items-center gap-1">
    <IconButton
      label="Уменьшить"
      icon={<ZoomOut size={17} aria-hidden />}
      onClick={onZoomOut}
      disabled={!onZoomOut}
    />
    <span
      aria-live="polite"
      className="w-11 text-center text-[13px] tabular-nums text-slate-600 dark:text-slate-300"
    >
      {Math.round(scale * 100)}%
    </span>
    <IconButton
      label="Увеличить"
      icon={<ZoomIn size={17} aria-hidden />}
      onClick={onZoomIn}
      disabled={!onZoomIn}
    />
  </div>
);
