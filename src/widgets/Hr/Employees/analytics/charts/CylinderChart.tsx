import type { IChartProps } from "../model";
import { ChartColumns } from "./ChartColumns";

const CYLINDER = (
  <span className="hr-chart__cylinder">
    <span className="hr-chart__cylinder-cap" />
  </span>
);

export const CylinderChart = (props: IChartProps) => <ChartColumns {...props} mark={CYLINDER} />;
