import { useState, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer } from "recharts";
import { ChartEmptyState, Loader, EmptyState, If } from "@shared/ui";
import { usePersonalAnalytics } from "./analytics/usePersonalAnalytics";
import { AnalyticsKpiCards } from "./analytics/AnalyticsKpiCards";
import { AnalyticsChartSwitcher, ChartType } from "./analytics/AnalyticsChartSwitcher";
import { CategoricalChart } from "./analytics/AnalyticsCharts";
import { ProgressSection } from "./analytics/ProgressSection";
import { CalendarEventsSection } from "./analytics/CalendarEventsSection";
import type { ICategoricalDatum } from "./analytics/lib";

const hasValues = (data: ICategoricalDatum[]) => data.some((d) => d.value > 0);

export const AnalyticsTab = memo(() => {
	const [statusChartType, setStatusChartType] = useState<ChartType>("bar");
	const [priorityChartType, setPriorityChartType] = useState<ChartType>("bar");
	const [progressChartType, setProgressChartType] = useState<ChartType>("bar");
	const [calEventsChartType, setCalEventsChartType] = useState<ChartType>("area");

	const {
		summary,
		statusData,
		priorityData,
		progressData,
		calEventsData,
		isLoading,
		isError,
		refetch,
	} = usePersonalAnalytics();

	const handleStatusChartChange = useCallback((v: ChartType) => setStatusChartType(v), []);
	const handlePriorityChartChange = useCallback((v: ChartType) => setPriorityChartType(v), []);
	const handleProgressChartChange = useCallback((v: ChartType) => setProgressChartType(v), []);
	const handleCalEventsChartChange = useCallback((v: ChartType) => setCalEventsChartType(v), []);

	return (
		<div>
			<If is={isLoading}>
				<div className="flex! justify-center! items-center! min-h-[440px]!">
					<Loader />
				</div>
			</If>

			<If is={isError || !summary}>
				<div className="flex! justify-center! items-center! min-h-[440px]!">
					<EmptyState
						title="Не удалось загрузить аналитику"
						description="Проверьте подключение и попробуйте обновить данные."
						actionText="Повторить"
						onAction={() => refetch()}
					/>
				</div>
			</If>

			<If is={!isLoading && !isError && !!summary}>
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					className="flex! flex-col! gap-5! pb-6!"
				>
					<AnalyticsKpiCards summary={summary!} />

					<div className="grid! grid-cols-1! lg:grid-cols-2! gap-4!">
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 0.2 }}
							className="rounded-3xl! bg-white/70! dark:bg-th-raised/90! backdrop-blur-sm! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! p-5!"
						>
							<div className="flex! items-center! justify-between! mb-4!">
								<h3 className="text-sm! font-bold! text-zinc-700! dark:text-zinc-200!">
									Статус задач
								</h3>
								<AnalyticsChartSwitcher current={statusChartType} onChange={handleStatusChartChange} />
							</div>
							<AnimatePresence mode="wait">
								<motion.div key={statusChartType} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
									{hasValues(statusData) ? (
										<ResponsiveContainer width="100%" height={220}>
											<CategoricalChart type={statusChartType} data={statusData} stroke="var(--th-accent-500)" gradId="mainStatusGrad" />
										</ResponsiveContainer>
									) : (
										<ChartEmptyState text="Нет задач для отображения статусов" />
									)}
								</motion.div>
							</AnimatePresence>
							<div className="flex! flex-wrap! gap-2! mt-2!">
								{statusData.map((d) => (
									<div key={d.name} className="flex! items-center! gap-1.5!">
										<span className="w-2! h-2! rounded-full! flex-shrink-0!" style={{ background: d.fill }} />
										<span className="text-[10px]! text-zinc-500! dark:text-zinc-400!">{d.name}</span>
										<span className="text-[10px]! font-bold! text-zinc-700! dark:text-zinc-200!">{d.value}</span>
									</div>
								))}
							</div>
						</motion.div>

						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ duration: 0.2 }}
							className="rounded-3xl! bg-white/70! dark:bg-th-raised/90! backdrop-blur-sm! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! p-5!"
						>
							<div className="flex! items-center! justify-between! mb-4!">
								<h3 className="text-sm! font-bold! text-zinc-700! dark:text-zinc-200!">
									Приоритет задач
								</h3>
								<AnalyticsChartSwitcher current={priorityChartType} onChange={handlePriorityChartChange} />
							</div>
							<AnimatePresence mode="wait">
								<motion.div key={priorityChartType} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
									{hasValues(priorityData) ? (
										<ResponsiveContainer width="100%" height={220}>
											<CategoricalChart type={priorityChartType} data={priorityData} stroke="#f97316" gradId="mainPriorityGrad" />
										</ResponsiveContainer>
									) : (
										<ChartEmptyState text="Нет задач для отображения приоритетов" />
									)}
								</motion.div>
							</AnimatePresence>
							<div className="flex! flex-wrap! gap-2! mt-2!">
								{priorityData.map((d) => (
									<div key={d.name} className="flex! items-center! gap-1.5!">
										<span className="w-2! h-2! rounded-full! flex-shrink-0!" style={{ background: d.fill }} />
										<span className="text-[10px]! text-zinc-500! dark:text-zinc-400!">{d.name}</span>
										<span className="text-[10px]! font-bold! text-zinc-700! dark:text-zinc-200!">{d.value}</span>
									</div>
								))}
							</div>
						</motion.div>
					</div>

					<ProgressSection
						chartType={progressChartType}
						onChartTypeChange={handleProgressChartChange}
						data={progressData}
						avgProgress={summary?.avg_progress}
					/>

					<CalendarEventsSection
						chartType={calEventsChartType}
						onChartTypeChange={handleCalEventsChartChange}
						data={calEventsData}
					/>
				</motion.div>
			</If>
		</div>
	);
});
