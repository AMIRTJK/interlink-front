import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { IPersonalAnalyticsSummary, PersonalTaskStatus } from "./lib";

interface IProps {
	summary: IPersonalAnalyticsSummary;
	// Клик по карточке открывает список задач этого статуса.
	onSelectStatus?: (status: PersonalTaskStatus) => void;
}

const kpiColorMap: Record<string, string> = {
	emerald: "text-emerald-700! dark:text-emerald-400!",
	indigo: "text-indigo-700! dark:text-indigo-400!",
	red: "text-red-600! dark:text-red-400!",
	blue: "text-blue-700! dark:text-blue-400!",
};

const kpiBgMap: Record<string, string> = {
	emerald: "bg-emerald-50! dark:bg-emerald-900/20!",
	indigo: "bg-indigo-50! dark:bg-indigo-900/20!",
	red: "bg-red-50! dark:bg-red-900/20!",
	blue: "bg-blue-50! dark:bg-blue-900/20!",
};

const CARD_CLASS =
	"rounded-2xl! p-4! text-left! w-full! bg-white/70! dark:bg-th-raised/90! backdrop-blur-sm! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! transition-all! duration-200!";

const CLICKABLE_CARD_CLASS =
	"cursor-pointer! hover:border-th-accent-500/60! hover:bg-white/90! dark:hover:bg-th-high/40!";

interface IKpiCard {
	label: string;
	value: string;
	sub: string;
	color: string;
	status?: PersonalTaskStatus;
}

const buildKpiCards = (summary: IPersonalAnalyticsSummary): IKpiCard[] => [
	{
		label: "Выполнено",
		value: `${Math.round(summary.completion_pct ?? 0)}%`,
		sub: `${summary.completed_tasks ?? 0} из ${summary.total_tasks ?? 0}`,
		color: "emerald",
		status: "completed",
	},
	{
		label: "Средний прогресс",
		value: `${Math.round(summary.avg_progress ?? 0)}%`,
		sub: "по всем задачам",
		color: "indigo",
	},
	{
		label: "Просрочено",
		value: String(summary.overdue_tasks ?? 0),
		sub: "задач",
		color: "red",
		status: "overdue",
	},
	{
		label: "В работе",
		value: String(summary.in_progress_tasks ?? 0),
		sub: "активных",
		color: "blue",
		status: "in_progress",
	},
];

export const AnalyticsKpiCards = memo(({ summary, onSelectStatus }: IProps) => {
	const kpiCards = useMemo(() => buildKpiCards(summary), [summary]);

	return (
		<div className="grid! grid-cols-2! lg:grid-cols-4! gap-3!">
			{kpiCards.map((card) => {
				const isClickable = Boolean(card.status && onSelectStatus);

				return (
					<motion.button
						key={card.label}
						type="button"
						disabled={!isClickable}
						aria-label={
							isClickable ? `Показать задачи: ${card.label}` : undefined
						}
						onClick={() => {
							if (card.status && onSelectStatus) onSelectStatus(card.status);
						}}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.15 }}
						className={`${CARD_CLASS} ${isClickable ? CLICKABLE_CARD_CLASS : "cursor-default!"}`}
					>
						<div className={`text-xs! font-semibold! mb-1! ${kpiColorMap[card.color]}`}>
							{card.label}
						</div>
						<div className={`text-3xl! font-black! leading-none! ${kpiColorMap[card.color]}`}>
							{card.value}
						</div>
						<div
							className={`text-xs! mt-1! px-2! py-0.5! rounded-full! inline-block! ${kpiBgMap[card.color]} ${kpiColorMap[card.color]}`}
						>
							{card.sub}
						</div>
					</motion.button>
				);
			})}
		</div>
	);
});
