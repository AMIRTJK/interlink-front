import { ChevronsDownUp, ChevronsUpDown, Maximize, Minus, Plus, type LucideIcon } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { MAX_ZOOM, MIN_ZOOM } from "./chartView";

interface IProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

const BarButton = ({
  label,
  icon: Icon,
  onClick,
  isDisabled = false,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  isDisabled?: boolean;
}) => (
  <Tooltip title={label}>
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={isDisabled}
      className="grid size-8 place-items-center rounded-lg text-zinc-600 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-th-high disabled:opacity-40"
    >
      <Icon className="size-4" />
    </button>
  </Tooltip>
);

export const ZoomBar = ({ zoom, onZoomIn, onZoomOut, onFit, onExpandAll, onCollapseAll }: IProps) => (
  <div
    role="toolbar"
    aria-label="Масштаб схемы"
    className="ui-glass-soft absolute bottom-3 right-3 flex items-center gap-0.5 rounded-xl border border-zinc-200 bg-white/95 p-1 shadow-sm dark:border-th-high/50 dark:bg-th-raised/95"
  >
    <BarButton label="Уменьшить" icon={Minus} onClick={onZoomOut} isDisabled={zoom <= MIN_ZOOM} />
    <span
      aria-live="polite"
      className="w-12 text-center text-xs font-medium tabular-nums text-zinc-500 dark:text-slate-400">
      {Math.round(zoom * 100)}%
    </span>
    <BarButton label="Увеличить" icon={Plus} onClick={onZoomIn} isDisabled={zoom >= MAX_ZOOM} />
    <BarButton label="Вписать в экран" icon={Maximize} onClick={onFit} />
    <span className="mx-1 h-5 w-px bg-zinc-200 dark:bg-th-high" />
    <BarButton label="Развернуть все ветки" icon={ChevronsUpDown} onClick={onExpandAll} />
    <BarButton label="Свернуть все ветки" icon={ChevronsDownUp} onClick={onCollapseAll} />
  </div>
);
