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
import type { ICategoricalDatum, IProgressDatum } from "./lib";
import { axisTick, CLICKABLE_STYLE } from "./chartConstants";
import { CustomChartTooltip } from "./CustomChartTooltip";

export { formatEventsWord } from "./CustomChartTooltip";
export {
	CalendarEventsChart,
	CALENDAR_PIE_COLORS,
	type ICalendarPieDatum,
} from "./CalendarEventsChart";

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
					{data.map((entry) => (
						<Cell key={entry.key} fill={entry.fill} style={clickableStyle} />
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
				{data.map((entry) => (
					<Cell key={entry.key} fill={entry.fill} />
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
// Оттенки акцента темы: прогресс-диаграмма одноцветная и красится цветом темы.
const PROGRESS_PIE_COLORS = [
	"var(--th-accent-500)",
	"var(--th-accent-400)",
	"var(--th-accent-300)",
	"var(--th-accent-200)",
	"var(--th-accent-600)",
	"var(--th-accent-700)",
	"var(--th-accent-800)",
	"var(--th-accent-900)",
	"var(--th-accent-950)",
	"var(--th-accent-100)",
];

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
		const totalProgress = data.reduce((sum, item) => sum + item.progress, 0);
		const pieData = totalProgress > 0 ? data : [{ name: "Нет прогресса", progress: 1, fullTitle: "Прогресс 0%" }];
		return (
			<PieChart>
				<Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={88} paddingAngle={totalProgress > 0 ? 3 : 0} dataKey="progress" stroke="none">
					{pieData.map((e, i) => (
						<Cell key={"id" in e ? e.id : "empty"} fill={totalProgress > 0 ? PROGRESS_PIE_COLORS[i % PROGRESS_PIE_COLORS.length] : "rgba(148, 163, 184, 0.22)"} />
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
					<stop offset="95%" stopColor="var(--th-accent-500)" stopOpacity={0} />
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
