import type { CSSProperties, ReactNode } from "react";
import { formatShort } from "../lib/format";
import { maxValue, pointColor, sumValues, toRatio } from "../lib/chart";
import type { IChartProps } from "../model";
import { ChartLabel } from "./ChartLabel";
import { describeValue, getMarkProps } from "./markProps";

interface IProps extends IChartProps {
  /** Фигура над осью; высоту и цвет ей задают переменные `--ratio` и `--c`. */
  mark: ReactNode;
  /** Рисунок под фигурами во всю ширину: линия с заливкой. */
  backdrop?: ReactNode;
}

const MIN_COLUMN_WIDTH = 58;

/** Общая сетка столбцов, цилиндров и линии: шкала, значения и подписи. */
export const ChartColumns = ({ points, unit, hasShare, onActive, mark, backdrop }: IProps) => {
  const total = sumValues(points);
  const max = maxValue(points);
  return (
    <div className="hr-chart__scroll">
      <div className="hr-chart__columns" style={{ minWidth: points.length * MIN_COLUMN_WIDTH }}>
        <div className="hr-chart__grid" aria-hidden />
        {backdrop}
        {points.map((point, index) => (
          <button
            key={point.key}
            {...getMarkProps(point, describeValue(point, total, unit, hasShare), onActive)}
            className="hr-chart__mark hr-chart__column"
            style={
              {
                "--c": pointColor(point, index),
                "--ratio": toRatio(point.value, max),
              } as CSSProperties
            }
          >
            <span className="hr-chart__plot">
              <span className="hr-chart__value">{formatShort(point.value)}</span>
              {mark}
            </span>
            <ChartLabel text={point.label} className="hr-chart__label" />
          </button>
        ))}
      </div>
    </div>
  );
};
