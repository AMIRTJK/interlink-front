import { memo, useCallback } from "react";
import type { MouseHandlerDataParam } from "recharts";
import {
	BarChart,
	Bar,
	AreaChart,
	Area,
	PieChart,
	Pie,
	Cell,
	XAxis,
	YAxis,
	Tooltip,
} from "recharts";
import { ChartType } from "./AnalyticsChartSwitcher";
import { resolveChartIndex } from "./chartClickLib";
import type { IMonthlyDatum } from "./lib";
import { axisTick, CLICKABLE_STYLE } from "./chartConstants";
import { CustomChartTooltip } from "./CustomChartTooltip";

export type ICalendarPieDatum = IMonthlyDatum & {
	color: string;
};

interface ICalendarChartProps {
	type: ChartType;
	data: IMonthlyDatum[];
	pieData?: ICalendarPieDatum[];
	activeMonth?: string | null;
	onHoverMonth?: (month: string | null) => void;
	// Клик по столбцу, точке области или сегменту: номер месяца 1-12.
	onSelectMonth?: (monthNumber: number) => void;
}

export const CALENDAR_PIE_COLORS = [
	"#38bdf8",
	"#818cf8",
	"#34d399",
	"#fbbf24",
	"#f472b6",
	"#fb7185",
] as const;

export const CalendarEventsChart = memo(
	({ type, data, pieData, activeMonth, onHoverMonth, onSelectMonth }: ICalendarChartProps) => {
		const stroke = "#38bdf8";

		const handleChartClick = useCallback(
			(state: MouseHandlerDataParam) => {
				if (!onSelectMonth) return;
				const index = resolveChartIndex(state.activeTooltipIndex);
				const entry = index === null ? undefined : data[index];
				if (entry) onSelectMonth(entry.monthNumber);
			},
			[data, onSelectMonth],
		);

		const clickableStyle = onSelectMonth ? CLICKABLE_STYLE : undefined;

		if (type === "bar") {
			return (
				<BarChart data={data} barSize={36} margin={{ top: 4, right: 4, left: 0, bottom: 4 }} onClick={handleChartClick} style={clickableStyle}>
					<XAxis dataKey="month" axisLine={false} tickLine={false} tick={axisTick} />
					<YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} width={24} />
					<Tooltip content={<CustomChartTooltip unit="events" />} cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} />
					<Bar dataKey="count" fill={stroke} radius={[6, 6, 0, 0]} />
				</BarChart>
			);
		}
		if (type === "pie") {
			const slices =
				pieData ??
				data
					.map((entry, idx) => ({
						...entry,
						color: CALENDAR_PIE_COLORS[idx % CALENDAR_PIE_COLORS.length],
					}))
					.filter((entry) => entry.count > 0);

			return (
				<PieChart width={216} height={216}>
					<Pie
						data={slices}
						cx="50%"
						cy="50%"
						innerRadius={64}
						outerRadius={92}
						paddingAngle={slices.length > 1 ? 4 : 0}
						cornerRadius={6}
						stroke="none"
						dataKey="count"
						nameKey="fullMonth"
						isAnimationActive={false}
						onMouseEnter={(_data, idx) => {
							const item = slices[idx];
							if (item && onHoverMonth) onHoverMonth(item.month);
						}}
						onClick={(_data, idx) => {
							const item = slices[idx];
							if (item && onSelectMonth) onSelectMonth(item.monthNumber);
						}}
					>
						{slices.map((entry) => {
							const isDimmed = Boolean(activeMonth && activeMonth !== entry.month);
							return (
								<Cell
									key={`cal-pie-${entry.month}`}
									fill={entry.color}
									fillOpacity={isDimmed ? 0.3 : 1}
									style={{ transition: "fill-opacity 150ms ease", cursor: "pointer", outline: "none" }}
								/>
							);
						})}
					</Pie>
					<Tooltip content={<CustomChartTooltip unit="events" />} />
				</PieChart>
			);
		}
		return (
			<AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 4 }} onClick={handleChartClick} style={clickableStyle}>
				<defs>
					<linearGradient id="calEventsAreaGrad" x1="0" y1="0" x2="0" y2="1">
						<stop offset="5%" stopColor={stroke} stopOpacity={0.35} />
						<stop offset="95%" stopColor={stroke} stopOpacity={0} />
					</linearGradient>
				</defs>
				<XAxis dataKey="month" axisLine={false} tickLine={false} tick={axisTick} />
				<YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} width={24} />
				<Tooltip content={<CustomChartTooltip unit="events" />} />
				<Area type="monotone" dataKey="count" stroke={stroke} strokeWidth={2} fillOpacity={1} fill="url(#calEventsAreaGrad)" dot={{ r: 4, fill: stroke, strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6, fill: stroke }} />
			</AreaChart>
		);
	},
);
