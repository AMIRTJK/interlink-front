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

export const CustomChartTooltip = ({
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
