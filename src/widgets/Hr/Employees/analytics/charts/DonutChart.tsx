import { useState, type CSSProperties } from "react";
import { cn } from "@shared/lib";
import type { IChartPoint, IChartProps } from "../model";
import { buildSegments, collapseTail, pointColor, sumValues } from "../lib/chart";
import { formatShort } from "../lib/format";
import { ChartLabel } from "./ChartLabel";
import { describeValue, getMarkProps } from "./markProps";

const SIZE = 140;
const STROKE = 16;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;
const GAP = 2;
const MIN_ARC = 1;

export const DonutChart = ({ points, unit, hasShare, center, onActive }: IChartProps) => {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const slices = collapseTail(points);
  const segments = buildSegments(slices);
  const active = slices.find(({ key }) => key === activeKey);
  const total = sumValues(slices);
  const gap = segments.length > 1 ? GAP : 0;

  const handleActive = (point: IChartPoint | null) => {
    setActiveKey(point?.key ?? null);
    onActive(point);
  };

  const isDimmed = (key: string) => active !== undefined && active.key !== key;

  return (
    <div className="hr-chart__donut">
      <div className="relative size-[140px] shrink-0">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" aria-hidden>
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            className="hr-chart__donut-track"
          />
          {segments.map(({ key, color, start, length }) => (
            <circle
              key={key}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={STROKE}
              strokeDasharray={`${Math.max(length * LENGTH - gap, MIN_ARC)} ${LENGTH}`}
              strokeDashoffset={-start * LENGTH}
              className={cn("hr-chart__arc", isDimmed(key) && "hr-chart__arc--dimmed")}
              style={{ stroke: color }}
              onMouseEnter={() => handleActive(slices.find((slice) => slice.key === key) ?? null)}
              onMouseLeave={() => handleActive(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="hr-chart__center">
            {active ? formatShort(active.value) : center.value}
          </span>
          <span className="hr-chart__muted w-full truncate text-[11px]">
            {active ? active.label : center.caption}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-0.5">
        {slices.map((point, index) => {
          const description = describeValue(point, total, unit, hasShare);
          return (
            <li key={point.key}>
              <button
                {...getMarkProps(point, description, handleActive)}
                className={cn("hr-chart__legend", isDimmed(point.key) && "hr-chart__legend--dimmed")}
                style={{ "--c": pointColor(point, index) } as CSSProperties}
              >
                <span className="hr-chart__legend-dot" />
                <ChartLabel text={point.label} tooltipFrom={22} className="flex-1 text-left" />
                <span className="hr-chart__strong shrink-0 text-[13px] tabular-nums">
                  {description}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
