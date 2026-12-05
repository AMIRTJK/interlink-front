import React, { memo, useCallback } from "react";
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
	CartesianGrid,
	LabelList,
} from "recharts";
import { ChartType } from "./AnalyticsChartSwitcher";
import { resolveChartIndex } from "./chartClickLib";
import type { ICategoricalDatum, IProgressDatum, IMonthlyDatum } from "./lib";

const axisTick = { fontSize: 11, fill: "#9ca3af" } as const;
// Константа, а не литерал в JSX: иначе каждый рендер пересоздаёт style графика.
const CLICKABLE_STYLE = { cursor: "pointer" } as const;

type TooltipPayloadItem = {
	value?: number;
	name?: string;
	color?: string;
	payload?: { fullTitle?: string; fullMonth?: string; fill?: string };
};

interface ICustomTooltipProps {
	active?: boolean;
	label?: string;
	payload?: TooltipPayloadItem[];
	unit: "tasks" | "percent" | "events";
	overrideZeroPercent?: boolean;
}

export const formatEventsWord = (count: number): string => {
	const mod100 = count % 100;
	const mod10 = count % 10;
	if (mod100 >= 11 && mod100 <= 14) return "событий";
	if (mod10 === 1) return "событие";
	if (mod10 >= 2 && mod10 <= 4) return "события";
	return "событий";
};

const CustomChartTooltip = ({
	active,
	label,
	payload,
	unit,
	overrideZeroPercent,
}: ICustomTooltipProps) => {
	if (!active || !payload?.length) return null;
	const item = payload[0];
	const title =
		item.payload?.fullTitle ||
		item.payload?.fullMonth ||
		label ||
		item.name ||
		"";
	const rawVal = overrideZeroPercent ? 0 : (item.value ?? 0);
	const formattedVal =
		unit === "percent"
			? `${rawVal}%`
			: unit === "events"
				? `${rawVal} ${formatEventsWord(rawVal)}`
				: `${rawVal} задач`;
	const dotColor = item.payload?.fill || item.color || "var(--th-accent-500)";

	return (
		<div className="rounded-xl bg-white dark:bg-th-raised border border-zinc-200 dark:border-th-high px-3 py-2 shadow-lg text-xs">
			{title && (
				<div className="font-semibold text-zinc-800 dark:text-slate-100 mb-1">
					{title}
				</div>
			)}
			<div className="flex items-center gap-2 text-zinc-600 dark:text-slate-300">
				<span
					className="w-2 h-2 rounded-full shrink-0"
					style={{ backgroundColor: dotColor }}
				/>
				<span>{unit === "percent" ? "Прогресс" : "Кол-во"}:</span>
				<span className="font-bold text-zinc-900 dark:text-slate-100 tabular-nums">
					{formattedVal}
				</span>
			</div>
		</div>
	);
};

interface ICategoricalChartProps {
	type: ChartType;
	data: ICategoricalDatum[];
	stroke: string;
	gradId: string;
	// Клик по столбцу, точке области или сегменту: индекс в data.
	onSelectIndex?: (index: number) => void;
}

export const CategoricalChart = memo(({ type, data, stroke, gradId, onSelectIndex }: ICategoricalChartProps) => {
	const handleChartClick = useCallback(
		(state: MouseHandlerDataParam) => {
			if (!onSelectIndex) return;
			const index = resolveChartIndex(state.activeTooltipIndex);
			if (index !== null && data[index]) onSelectIndex(index);
		},
		[data, onSelectIndex],
	);

	const handleSliceClick = useCallback(
		(_slice: unknown, index: number) => {
			if (onSelectIndex && data[index]) onSelectIndex(index);
		},
		[data, onSelectIndex],
	);

	const clickableStyle = onSelectIndex ? CLICKABLE_STYLE : undefined;

	if (type === "area") {
		return (
			<AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 4 }} onClick={handleChartClick} style={clickableStyle}>
				<defs>
					<linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
						<stop offset="5%" stopColor={stroke} stopOpacity={0.3} />
						<stop offset="95%" stopColor={stroke} stopOpacity={0} />
					</linearGradient>
				</defs>
				<XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} />
				<YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} width={24} />
				<Tooltip content={<CustomChartTooltip unit="tasks" />} />
				<Area type="monotone" dataKey="value" stroke={stroke} strokeWidth={2} fillOpacity={1} fill={`url(#${gradId})`} dot={{ r: 4, fill: stroke, strokeWidth: 2, stroke: "#fff" }} />
			</AreaChart>
		);
	}
	if (type === "pie") {
		return (
			<PieChart>
				<Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value" onClick={handleSliceClick}>
					{data.map((entry, i) => (
						<Cell key={`pie-${gradId}-${i}`} fill={entry.fill} style={clickableStyle} />
					))}
				</Pie>
				<Tooltip content={<CustomChartTooltip unit="tasks" />} />
			</PieChart>
		);
	}
	return (
		<BarChart data={data} barSize={36} margin={{ top: 4, right: 4, left: 0, bottom: 4 }} onClick={handleChartClick} style={clickableStyle}>
			<XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} />
			<YAxis axisLine={false} tickLine={false} tick={axisTick} allowDecimals={false} width={24} />
			<Tooltip content={<CustomChartTooltip unit="tasks" />} cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} />
			<Bar dataKey="value" radius={[6, 6, 0, 0]}>
				{data.map((entry, i) => (
					<Cell key={`bar-${gradId}-${i}`} fill={entry.fill} />
				))}
			</Bar>
		</BarChart>
	);
});

interface IProgressChartProps {
	type: ChartType;
	data: IProgressDatum[];
}

const progressYAxisTick = { fontSize: 10, fill: "#9ca3af" } as const;
const gridStroke = "rgba(148, 163, 184, 0.16)";

export const ProgressChart = memo(({ type, data }: IProgressChartProps) => {
	const formatPercent = (v: number) => `${v}%`;

	if (type === "bar") {
		return (
			<BarChart data={data} barSize={32} margin={{ top: 18, right: 12, left: 0, bottom: 4 }}>
				<CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
				<XAxis dataKey="name" axisLine={false} tickLine={false} tick={progressYAxisTick} />
				<YAxis axisLine={false} tickLine={false} tick={progressYAxisTick} tickFormatter={formatPercent} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} width={36} />
				<Tooltip content={<CustomChartTooltip unit="percent" />} cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} />
				<Bar dataKey="progress" fill="var(--th-accent-500)" radius={[6, 6, 0, 0]} minPointSize={4}>
					<LabelList dataKey="progress" position="top" formatter={(v: unknown) => `${v ?? 0}%`} style={{ fontSize: 10, fill: "#9ca3af", fontWeight: 600 }} />
				</Bar>
			</BarChart>
		);
	}
	if (type === "pie") {
		const pieColors = ["#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#818cf8", "#4f46e5", "#7c3aed", "#6d28d9", "#4338ca", "#3730a3"];
		const totalProgress = data.reduce((sum, item) => sum + item.progress, 0);
		const pieData = totalProgress > 0 ? data : [{ name: "Нет прогресса", progress: 1, fullTitle: "Прогресс 0%" }];
		return (
			<PieChart>
				<Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={88} paddingAngle={totalProgress > 0 ? 3 : 0} dataKey="progress" stroke="none">
					{pieData.map((_e, i) => (
						<Cell key={`pg-pie-${i}`} fill={totalProgress > 0 ? pieColors[i % pieColors.length] : "rgba(148, 163, 184, 0.22)"} />
					))}
				</Pie>
				<Tooltip content={<CustomChartTooltip unit="percent" overrideZeroPercent={totalProgress === 0} />} />
			</PieChart>
		);
	}
	return (
		<AreaChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
			<defs>
				<linearGradient id="mainProgressGrad" x1="0" y1="0" x2="0" y2="1">
					<stop offset="5%" stopColor="var(--th-accent-500)" stopOpacity={0.3} />
					<stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
				</linearGradient>
			</defs>
			<CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
			<XAxis dataKey="name" axisLine={false} tickLine={false} tick={progressYAxisTick} />
			<YAxis axisLine={false} tickLine={false} tick={progressYAxisTick} tickFormatter={formatPercent} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} width={36} />
			<Tooltip content={<CustomChartTooltip unit="percent" />} />
			<Area type="monotone" dataKey="progress" stroke="var(--th-accent-500)" strokeWidth={2} fillOpacity={1} fill="url(#mainProgressGrad)" dot={{ r: 4, fill: "var(--th-accent-500)", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6, fill: "var(--th-accent-500)" }} />
		</AreaChart>
	);
});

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
