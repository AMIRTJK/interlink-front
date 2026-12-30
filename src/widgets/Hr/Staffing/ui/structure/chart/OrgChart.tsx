import { cn } from "@shared/lib";
import { flattenUnits } from "../lib";
import type { IStaffToggleProps, IUnit, IUnitViewProps } from "../model";
import { ChartNode } from "./ChartNode";
import { layoutUnits } from "./layout";
import { MiniMap } from "./MiniMap";
import { usePanZoom } from "./usePanZoom";
import { ZoomBar } from "./ZoomBar";

interface IProps extends Omit<IUnitViewProps, "rows">, IStaffToggleProps {
  roots: IUnit[];
  collapsed: ReadonlySet<string>;
  onToggle: (id: string) => void;
  onCollapse: (ids: string[]) => void;
}

const ZOOM_STEP = 1.25;
const DOT_STEP = 28;

export const OrgChart = ({ roots, collapsed, expandedStaff, matches, selectedId, ...props }: IProps) => {
  const layout = layoutUnits(roots, collapsed, expandedStaff);
  const { containerRef, view, viewport, isDragging, panHandlers, zoomTo, fit, reveal, centerOn } =
    usePanZoom(layout, selectedId);
  const isDimmed = (id: string) => !!matches && !matches.has(id);

  return (
    <div className="ui-glass relative overflow-hidden rounded-3xl border border-zinc-200 bg-white/40 shadow-xs dark:border-th-high/50 dark:bg-th-raised/90">
      <div
        ref={containerRef}
        {...panHandlers}
        className={cn(
          "org-chart-surface relative h-[calc(100dvh-16rem)] min-h-[460px] touch-none select-none overflow-hidden",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{
          backgroundSize: `${DOT_STEP * view.k}px ${DOT_STEP * view.k}px`,
          backgroundPosition: `${view.x}px ${view.y}px`,
        }}
      >
        <div
          className={cn(
            "absolute left-0 top-0 origin-top-left",
            view.isSmooth && "org-chart-smooth",
            viewport.width === 0 && "invisible",
          )}
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
          }}
        >
          <svg
            aria-hidden="true"
            width={layout.width}
            height={layout.height}
            className="pointer-events-none absolute left-0 top-0 overflow-visible"
          >
            {layout.edges.map((edge) => (
              <path
                key={edge.id}
                d={edge.d}
                className={cn("org-edge", isDimmed(edge.id) && "opacity-30")}
              />
            ))}
          </svg>
          {layout.nodes.map(({ unit, x, y, height }) => (
            <ChartNode
              key={unit.id}
              unit={unit}
              x={x}
              y={y}
              height={height}
              isSelected={unit.id === selectedId}
              isDimmed={isDimmed(unit.id)}
              isCollapsed={collapsed.has(unit.id)}
              isStaffOpen={expandedStaff.has(unit.id)}
              onSelect={(id) => {
                reveal(id);
                props.onSelect(id);
              }}
              onToggle={props.onToggle}
              onToggleStaff={props.onToggleStaff}
              onAddChild={props.onAddChild}
            />
          ))}
        </div>
      </div>
      <MiniMap
        layout={layout}
        view={view}
        viewport={viewport}
        selectedId={selectedId}
        onNavigate={centerOn}
        onZoom={(k) => zoomTo(() => k, false)}
      />
      <ZoomBar
        zoom={view.k}
        onZoomIn={() => zoomTo((k) => k * ZOOM_STEP, true)}
        onZoomOut={() => zoomTo((k) => k / ZOOM_STEP, true)}
        onFit={fit}
        onExpandAll={() => props.onCollapse([])}
        onCollapseAll={() =>
          props.onCollapse(
            flattenUnits(roots)
              .filter((unit) => unit.depth > 0 && unit.children.length > 0)
              .map((unit) => unit.id),
          )
        }
      />
      <p className="pointer-events-none absolute bottom-4 left-4 hidden text-[11px] text-zinc-500 dark:text-slate-400 sm:block">
        Тяните поле, чтобы двигать схему · колесо мыши меняет масштаб
      </p>
    </div>
  );
};
