import React, { memo } from "react";
import {
	BarChart2,
	PieChart as PieChartIcon,
	TrendingUp,
} from "lucide-react";
import { Tooltip } from "@shared/ui";

export type ChartType = "bar" | "area" | "pie";

interface IProps {
	current: ChartType;
	onChange: (v: ChartType) => void;
}

export const AnalyticsChartSwitcher = memo(({ current, onChange }: IProps) => {
	const renderBtn = (type: ChartType, icon: React.ReactNode, title: string) => (
		<Tooltip title={title} key={type}>
			<button
				type="button"
				onClick={() => onChange(type)}
				className={`rounded-full! border-0! outline-none! focus:outline-none! focus-visible:outline-none! p-1.5! transition-all! duration-200! cursor-pointer! ${
					current === type
						? "bg-th-accent-600! text-white! shadow-xs!"
						: "bg-transparent! text-slate-500! dark:text-zinc-400! hover:text-slate-800! dark:hover:text-zinc-100! hover:bg-slate-200/60! dark:hover:bg-th-high/50!"
				}`}
			>
				{icon}
			</button>
		</Tooltip>
	);

	return (
		<div className="ui-glass-soft rounded-full! bg-white/85! dark:bg-th-base/60! border-0! shadow-xs! p-0.5! flex! gap-0.5!">
			{renderBtn("bar", <BarChart2 size={12} />, "Столбцы")}
			{renderBtn("area", <TrendingUp size={12} />, "Область")}
			{renderBtn("pie", <PieChartIcon size={12} />, "Круговая")}
		</div>
	);
});
