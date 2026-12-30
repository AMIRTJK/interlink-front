import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { NODE_W, type IChartLayout } from "./layout";
import { MAX_ZOOM, MIN_ZOOM, type IChartView } from "./chartView";

interface IProps {
  layout: IChartLayout;
  view: IChartView;
  viewport: { width: number; height: number };
  selectedId: string;
  onNavigate: (x: number, y: number) => void;
  onZoom: (k: number) => void;
}

const WIDTH = 184;
const HEIGHT = 116;
const KEY_STEP = 0.2;

const DIRECTIONS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

export const MiniMap = ({ layout, view, viewport, selectedId, onNavigate, onZoom }: IProps) => {
  const isDragging = useRef(false);
  const scale = Math.min((WIDTH - 16) / layout.width, (HEIGHT - 16) / layout.height);
  const offsetX = (WIDTH - layout.width * scale) / 2;
  const offsetY = (HEIGHT - layout.height * scale) / 2;

  const centerX = (viewport.width / 2 - view.x) / view.k;
  const centerY = (viewport.height / 2 - view.y) / view.k;

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const direction = DIRECTIONS[event.key];
    if (!direction) return;
    event.preventDefault();
    onNavigate(
      centerX + (direction.x * viewport.width * KEY_STEP) / view.k,
      centerY + (direction.y * viewport.height * KEY_STEP) / view.k,
    );
  };

  const navigate = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (((event.clientX - rect.left) * WIDTH) / rect.width - offsetX) / scale;
    const y = (((event.clientY - rect.top) * HEIGHT) / rect.height - offsetY) / scale;
    onNavigate(
      Math.max(0, Math.min(layout.width, x)),
      Math.max(0, Math.min(layout.height, y)),
    );
  };

  return (
    <section
      aria-label="Навигатор структуры"
      className="ui-glass-soft absolute bottom-16 right-3 w-[184px] overflow-hidden rounded-2xl border border-zinc-200 bg-white/95 shadow-sm dark:border-th-high/50 dark:bg-th-raised/95"
    >
      <div className="flex items-center justify-between px-3 pt-2 text-[10px] font-medium text-zinc-500 dark:text-slate-400">
        <span>Вы здесь</span>
        <span className="tabular-nums">{Math.round(view.k * 100)}%</span>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="slider"
        tabIndex={0}
        aria-label="Мини-карта структуры"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(Math.max(0, Math.min(100, (centerX / layout.width) * 100)))}
        aria-valuetext="Положение окна на схеме. Стрелки перемещают окно."
        className="block h-[116px] w-full cursor-crosshair touch-none outline-hidden focus-visible:ring-2 focus-visible:ring-th-accent-500"
        onKeyDown={handleKeyDown}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          isDragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          navigate(event);
        }}
        onPointerMove={(event) => isDragging.current && navigate(event)}
        onPointerUp={() => {
          isDragging.current = false;
        }}
        onPointerCancel={() => {
          isDragging.current = false;
        }}
      >
        <g transform={`translate(${offsetX} ${offsetY}) scale(${scale})`}>
          {layout.edges.map((edge) => (
            <path
              key={edge.id}
              d={edge.d}
              fill="none"
              strokeWidth={1 / scale}
              className="stroke-zinc-300 dark:stroke-th-higher"
            />
          ))}
          {layout.nodes.map(({ unit, x, y, height }) => (
            <rect
              key={unit.id}
              x={x}
              y={y}
              width={NODE_W}
              height={height}
              rx={12}
              className={
                unit.id === selectedId ? "fill-th-accent-600" : "fill-zinc-300 dark:fill-th-higher"
              }
            />
          ))}
          <rect
            x={-view.x / view.k}
            y={-view.y / view.k}
            width={viewport.width / view.k}
            height={viewport.height / view.k}
            strokeWidth={1.5 / scale}
            rx={2 / scale}
            className="fill-th-accent-500/10 stroke-th-accent-600"
          />
          <circle cx={centerX} cy={centerY} r={2.5 / scale} className="fill-th-accent-600" />
        </g>
      </svg>
      <div className="px-3 pb-2">
        <input
          type="range"
          aria-label="Масштаб схемы в процентах"
          min={MIN_ZOOM * 100}
          max={MAX_ZOOM * 100}
          value={Math.round(view.k * 100)}
          onChange={(event) => onZoom(Number(event.target.value) / 100)}
          className="h-3 w-full cursor-pointer accent-th-accent-600"
        />
        <p className="mt-1 text-[9px] text-zinc-500 dark:text-slate-400">
          Нажмите или перетащите окно
        </p>
      </div>
    </section>
  );
};
