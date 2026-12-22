import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
	ResponsiveContainer,
	BarChart,
	Bar,
	LineChart,
	Line,
	AreaChart,
	Area,
	PieChart,
	Pie,
	Cell,
	XAxis,
	YAxis,
	Tooltip as RechartsTooltip,
} from "recharts";
import { ChartSwitcher, ChartType } from "./ChartSwitcher";
import { IFilesUploadActivityItem } from "./analyticsModel";

const axisTick = { fontSize: 11, fill: "#9ca3af" } as const;

const FilesVolumeTooltip = ({
	active,
	label,
	payload,
}: {
	active?: boolean;
	label?: string;
	payload?: { value?: number; name?: string; color?: string; payload?: { count?: number; sizeHuman?: string } }[];
}) => {
	const item = payload?.[0];
	if (!active || !item) return null;
	const title = label || item.name || "";
	const dotColor = item.color || "var(--th-accent-500)";
	return (
		<div className="rounded-xl bg-white dark:bg-th-raised border border-zinc-200 dark:border-th-high px-3 py-2 shadow-lg text-xs">
			{title && <div className="font-semibold text-zinc-800 dark:text-slate-100 mb-1">{title}</div>}
			<div className="flex items-center gap-2 text-zinc-600 dark:text-slate-300">
				<span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
				<span>Объём:</span>
				<span className="font-bold text-zinc-900 dark:text-slate-100 tabular-nums">
					{item.payload?.sizeHuman || "0 Б"} ({item.payload?.count ?? 0} файлов)
				</span>
			</div>
		</div>
	);
};
// Оттенки акцента темы: динамика загрузок — одноцветная серия.
const PIE_COLORS = [
	"var(--th-accent-500)",
	"var(--th-accent-400)",
	"var(--th-accent-600)",
	"var(--th-accent-300)",
	"var(--th-accent-700)",
];
const MONTHS = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];

const formatMonthLabel = (mStr?: string): string => {
	if (!mStr || typeof mStr !== "string") {
		return "";
	}
	const [year, month, ...rest] = mStr.split("-");
	if (year === undefined || month === undefined || rest.length > 0) return mStr;
	const monthName = MONTHS[parseInt(month, 10) - 1];
	return monthName ? `${monthName} '${year.slice(-2)}` : mStr;
};

interface IProps {
	uploadActivity?: IFilesUploadActivityItem[];
}

export const FilesVolumeChart = ({ uploadActivity = [] }: IProps) => {
	const [chartType, setChartType] = useState<ChartType>("bar");

	const chartData = uploadActivity.map((item) => {
		const valMb = parseFloat((item.total_size / (1024 * 1024)).toFixed(1));
		return {
			name: formatMonthLabel(item.month),
			value: valMb,
			count: item.count,
			sizeHuman: item.total_size_human || `${valMb} МБ`,
		};
	});

	const renderChartContent = () => {
		if (chartType === "line") {
			return (
				<LineChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
					<XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} />
					<YAxis axisLine={false} tickLine={false} tick={axisTick} width={30} />
					<RechartsTooltip content={<FilesVolumeTooltip />} />
					<Line type="monotone" dataKey="value" stroke="var(--th-accent-500)" strokeWidth={2} dot={{ r: 4, fill: "var(--th-accent-500)", strokeWidth: 2, stroke: "#fff" }} />
				</LineChart>
			);
		}
		if (chartType === "area") {
			return (
				<AreaChart data={chartData} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
					<defs>
						<linearGradient id="filesVolumeAreaGrad" x1="0" y1="0" x2="0" y2="1">
							<stop offset="5%" stopColor="var(--th-accent-500)" stopOpacity={0.35} />
							<stop offset="95%" stopColor="var(--th-accent-500)" stopOpacity={0} />
						</linearGradient>
					</defs>
					<XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} />
					<YAxis axisLine={false} tickLine={false} tick={axisTick} width={30} />
					<RechartsTooltip content={<FilesVolumeTooltip />} />
					<Area type="monotone" dataKey="value" stroke="var(--th-accent-500)" strokeWidth={2} fillOpacity={1} fill="url(#filesVolumeAreaGrad)" dot={{ r: 4, fill: "var(--th-accent-500)", strokeWidth: 2, stroke: "#fff" }} activeDot={{ r: 6, fill: "var(--th-accent-500)" }} />
				</AreaChart>
			);
		}
		if (chartType === "pie") {
			return (
				<PieChart>
					<Pie data={chartData} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value">
						{chartData.map((entry, i) => (
							<Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
						))}
					</Pie>
					<RechartsTooltip content={<FilesVolumeTooltip />} />
				</PieChart>
			);
		}
		return (
			<BarChart data={chartData} barSize={36} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
				<XAxis dataKey="name" axisLine={false} tickLine={false} tick={axisTick} />
				<YAxis axisLine={false} tickLine={false} tick={axisTick} width={30} />
				<RechartsTooltip cursor={{ fill: "rgba(148, 163, 184, 0.08)" }} content={<FilesVolumeTooltip />} />
				<Bar dataKey="value" fill="var(--th-accent-500)" radius={[6, 6, 0, 0]} />
			</BarChart>
		);
	};

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ duration: 0.3 }}
			className="rounded-3xl bg-white/70 dark:bg-th-raised/90 backdrop-blur-sm ui-glass border border-zinc-200 dark:border-th-high/50 p-5 min-h-[320px] flex flex-col justify-between"
		>
			{chartData.length === 0 ? (
				<div className="flex flex-col items-center justify-center h-full min-h-[260px]">
					<h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-200 mb-4">
						Динамика загрузок
					</h3>
					<span className="text-xs text-slate-400">
						Нет данных для отображения
					</span>
				</div>
			) : (
				<>
					<div className="flex items-center justify-between mb-4">
						<h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-200">
							Динамика загрузок
						</h3>
						<ChartSwitcher current={chartType} onChange={setChartType} />
					</div>
					<AnimatePresence mode="wait">
						<motion.div
							key={chartType}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.15 }}
						>
							<ResponsiveContainer width="100%" height={220}>
								{renderChartContent()}
							</ResponsiveContainer>
						</motion.div>
					</AnimatePresence>
				</>
			)}
		</motion.div>
	);
};
