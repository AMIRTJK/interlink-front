import { useId } from "react";
import { seriesColor, type IChartProps } from "../model";
import { maxValue, toRatio } from "../lib/chart";
import { monotonePath } from "../lib/monotonePath";
import { ChartColumns } from "./ChartColumns";

const DOT = <span className="hr-chart__dot" />;
const STROKE_COLORS = [seriesColor(0), seriesColor(1), seriesColor(2)];

/**
 * Координаты в процентах: SVG тянется за сеткой столбцов, поэтому точки линии
 * всегда по центру своих колонок и замерять ширину не нужно.
 */
export const LineChart = (props: IChartProps) => {
  const { points } = props;
  const id = useId();
  const max = maxValue(points);
  const coords = points.map((point, index) => ({
    x: ((index + 0.5) / points.length) * 100,
    y: 100 - toRatio(point.value, max) * 100,
  }));
  const first = coords[0];
  const last = coords[coords.length - 1];
  const path = monotonePath(coords);

  // Одна точка линии не образует: остаётся только её отметка.
  const backdrop = first && last && coords.length > 1 && (
    <svg className="hr-chart__line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <defs>
        {/* Координаты графика, а не фигуры: у ровной линии нулевая высота рамки,
            и градиент по фигуре браузер не нарисовал бы вовсе. */}
        <linearGradient id={`${id}-stroke`} gradientUnits="userSpaceOnUse" x1="0" x2="100" y1="0" y2="0">
          {STROKE_COLORS.map((color, index) => (
            <stop key={color} offset={index / 2} style={{ stopColor: color }} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}-fill`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="100">
          <stop offset="0" style={{ stopColor: seriesColor(1), stopOpacity: 0.3 }} />
          <stop offset="1" style={{ stopColor: seriesColor(1), stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={`${path} L${last.x},100 L${first.x},100 Z`} fill={`url(#${id}-fill)`} />
      <path
        d={path}
        fill="none"
        stroke={`url(#${id}-stroke)`}
        strokeWidth={2.5}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );

  return <ChartColumns {...props} mark={DOT} backdrop={backdrop} />;
};
