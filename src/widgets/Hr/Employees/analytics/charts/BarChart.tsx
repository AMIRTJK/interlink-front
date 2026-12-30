import type { IChartProps } from "../model";
import { ChartColumns } from "./ChartColumns";

const BAR = <span className="hr-chart__bar" />;

export const BarChart = (props: IChartProps) => <ChartColumns {...props} mark={BAR} />;
