import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartTip } from "./chartParts";
import { shortenName } from "./chartStyle";
import { CHART_HEIGHT } from "./MonthBars";

interface IProps {
  data: { name: string; value: number }[];
  valueName: string;
  getColor: (index: number) => string;
}

export const RankBars = ({ data, valueName, getColor }: IProps) => (
  <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
    <BarChart data={data} layout="vertical" margin={{ left: 4, right: 16 }}>
      <CartesianGrid horizontal={false} strokeOpacity={0.3} />
      <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
      <YAxis
        type="category"
        dataKey="name"
        tickLine={false}
        axisLine={false}
        width={150}
        fontSize={12}
        tickFormatter={shortenName}
      />
      <Tooltip content={<ChartTip />} />
      <Bar dataKey="value" name={valueName} radius={[0, 8, 8, 0]} maxBarSize={22}>
        {data.map((item, index) => (
          <Cell key={item.name} fill={getColor(index)} />
        ))}
      </Bar>
    </BarChart>
  </ResponsiveContainer>
);
