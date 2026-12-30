import type { CSSProperties } from "react";
import type { IChartProps } from "../model";
import { maxValue, pointColor, sumValues, toRatio } from "../lib/chart";
import { formatFull, formatShare } from "../lib/format";
import { ChartLabel } from "./ChartLabel";
import { describeValue, getMarkProps } from "./markProps";

export const TableChart = ({ points, unit, hasShare, onActive }: IChartProps) => {
  const total = sumValues(points);
  const max = maxValue(points);
  return (
    <ul className="hr-chart__table">
      {points.map((point, index) => (
        <li key={point.key}>
          <button
            {...getMarkProps(point, describeValue(point, total, unit, hasShare), onActive)}
            className="hr-chart__mark hr-chart__row"
            style={
              { "--c": pointColor(point, index), "--ratio": toRatio(point.value, max) } as CSSProperties
            }
          >
            <span className="flex w-full items-baseline gap-3">
              <ChartLabel text={point.label} tooltipFrom={30} className="flex-1 text-left" />
              <span className="hr-chart__strong shrink-0 tabular-nums">
                {formatFull(point.value, unit)}
              </span>
              {hasShare && (
                <span className="hr-chart__muted w-9 shrink-0 text-right text-xs tabular-nums">
                  {formatShare(point.value, total)}
                </span>
              )}
            </span>
            <span className="hr-chart__track">
              <span className="hr-chart__fill" />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};
