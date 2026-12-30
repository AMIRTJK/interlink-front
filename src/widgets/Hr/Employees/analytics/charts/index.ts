import "./columns.css";
import "./donut-table.css";
import type { ComponentType } from "react";
import type { IChartProps, TChartView } from "../model";
import { BarChart } from "./BarChart";
import { CylinderChart } from "./CylinderChart";
import { DonutChart } from "./DonutChart";
import { LineChart } from "./LineChart";
import { TableChart } from "./TableChart";

export { describeValue } from "./markProps";

export const CHARTS: Record<TChartView, ComponentType<IChartProps>> = {
  bars: BarChart,
  cylinders: CylinderChart,
  donut: DonutChart,
  line: LineChart,
  table: TableChart,
};
