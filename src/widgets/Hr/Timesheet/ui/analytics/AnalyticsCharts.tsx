import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@shared/lib";
import { NO_API_LABEL } from "../../model";
import { MUTED, TEXT } from "../common/classes";
import { ABSENCE_CODES, type TAnalytics } from "./buildAnalytics";
import { ChartCard } from "./ChartCard";
import { ChartLegend, ChartTip } from "./chartParts";
import { getVizColor, shortenName } from "./chartStyle";
import { CHART_HEIGHT, MonthBars } from "./MonthBars";
import { RankBars } from "./RankBars";

const ABSENCE_SERIES = ABSENCE_CODES.map(({ code, label }, index) => ({
  key: code,
  name: `${code} — ${label}`,
  color: getVizColor(index),
}));
const ABSENCE_LEGEND = ABSENCE_CODES.map(({ code, label }) => ({ code, text: shortenName(label) }));
const OVERTIME_SERIES = [{ key: "overtime", name: "Сверх нормы, ч", color: getVizColor(4) }];
const STAFF_GRADIENT_ID = "timesheet-staff";

export const AnalyticsCharts = ({ data }: { data: TAnalytics }) => {
  const { months, structure } = data;
  const isEmpty = !data.hasRows;

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <ChartCard
        title="Часы: факт и норма"
        hint="Отработанные часы по месяцам в сравнении с нормой производственного календаря"
        isEmpty={isEmpty}
        isWide
      >
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <ComposedChart data={months} margin={{ left: 4, right: 8 }}>
            <CartesianGrid vertical={false} strokeOpacity={0.3} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} width={44} fontSize={12} />
            <Tooltip content={<ChartTip />} />
            <Legend
              iconType="square"
              iconSize={8}
              formatter={(name) => <span className={cn("text-xs", TEXT)}>{name}</span>}
            />
            <Bar dataKey="hours" name="Отработано, ч" fill={getVizColor(0)} radius={[8, 8, 0, 0]} maxBarSize={44} />
            <Line dataKey="norm" name="Норма, ч" type="monotone" stroke={getVizColor(3)} strokeWidth={2.5} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard
        title="Структура отметок"
        hint="Сколько дней года пришлось на явки, отпуска, больничные и командировки"
        isEmpty={structure.length === 0}
      >
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <PieChart>
            <Tooltip content={<ChartTip />} />
            <Pie data={structure} dataKey="value" nameKey="code" innerRadius="55%" paddingAngle={2}>
              {structure.map((item, index) => (
                <Cell key={item.code} fill={getVizColor(index)} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <ChartLegend items={structure.map(({ code, value }) => ({ code, text: String(value) }))} />
      </ChartCard>
      <ChartCard
        title="Отсутствия по месяцам"
        hint="Дни отпусков, больничных и других отсутствий по видам"
        isEmpty={isEmpty}
      >
        <MonthBars months={months} series={ABSENCE_SERIES} isStacked />
        <ChartLegend items={ABSENCE_LEGEND} />
      </ChartCard>
      <ChartCard
        title="Численность по месяцам"
        hint="Сколько сотрудников вошло в табели каждого месяца"
        isEmpty={isEmpty}
      >
        <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
          <AreaChart data={months} margin={{ left: 4, right: 8 }}>
            <defs>
              <linearGradient id={STAFF_GRADIENT_ID} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={getVizColor(2)} stopOpacity={0.45} />
                <stop offset="100%" stopColor={getVizColor(2)} stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeOpacity={0.3} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} width={32} fontSize={12} allowDecimals={false} />
            <Tooltip content={<ChartTip />} />
            <Area
              dataKey="employees"
              name="Сотрудников"
              type="monotone"
              stroke={getVizColor(2)}
              strokeWidth={2.5}
              fill={`url(#${STAFF_GRADIENT_ID})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard
        title="Ход подписания"
        hint="Табели каждого месяца по статусам: черновик, на подтверждении, подписано"
        isEmpty={false}
      >
        <p className={cn("grid h-60 place-items-center text-sm", MUTED)}>
          Статусов и подписей {NO_API_LABEL}
        </p>
      </ChartCard>
      <ChartCard
        title="Часы по подразделениям"
        hint="Подразделения с наибольшим числом отработанных часов за год"
        isEmpty={data.units.length === 0}
      >
        <RankBars data={data.units} valueName="Часов" getColor={getVizColor} />
      </ChartCard>
      <ChartCard
        title="Часы сверх нормы"
        hint="Часы, отмеченные сверх нормы дня, включая работу в выходные и праздники"
        isEmpty={isEmpty}
      >
        <MonthBars months={months} series={OVERTIME_SERIES} />
      </ChartCard>
      <ChartCard
        title="Больше всего дней отсутствия"
        hint="Сотрудники с наибольшим числом дней отпусков, больничных и справок за год"
        isEmpty={data.absentPeople.length === 0}
      >
        <RankBars data={data.absentPeople} valueName="Дней" getColor={() => getVizColor(4)} />
      </ChartCard>
    </div>
  );
};
