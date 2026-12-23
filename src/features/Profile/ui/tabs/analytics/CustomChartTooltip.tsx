import { formatEventsWord } from "./eventsWord";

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

export const CustomChartTooltip = ({
	active,
	label,
	payload,
	unit,
	overrideZeroPercent,
}: ICustomTooltipProps) => {
	const item = payload?.[0];
	if (!active || !item) return null;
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
		<div className="ui-glass-overlay rounded-xl bg-white dark:bg-th-raised border border-zinc-200 dark:border-th-high px-3 py-2 shadow-lg text-xs">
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
