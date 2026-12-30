import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TAnalytics } from "./buildAnalytics";
import { ChartTip } from "./chartParts";

interface IProps {
  months: TAnalytics["months"];
  series: { key: string; name: string; color: string }[];
  isStacked?: boolean;
}

export const CHART_HEIGHT = 256;

export const MonthBars = ({ months, series, isStacked = false }: IProps) => (
  <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
    <BarChart data={months}>
      <CartesianGrid vertical={false} strokeOpacity={0.3} />
      <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
      <YAxis tickLine={false} axisLine={false} width={36} fontSize={12} />
      <Tooltip content={<ChartTip />} />
      {series.map(({ key, name, color }) => (
        <Bar
          key={key}
          dataKey={key}
          name={name}
          fill={color}
          stackId={isStacked ? "stack" : undefined}
          radius={isStacked ? 0 : [8, 8, 0, 0]}
          maxBarSize={36}
        />
      ))}
    </BarChart>
  </ResponsiveContainer>
);
