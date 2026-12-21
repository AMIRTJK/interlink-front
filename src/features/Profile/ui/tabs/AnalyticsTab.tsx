import { useState, useCallback, memo, Suspense } from "react";
import { motion } from "framer-motion";
import { Loader, EmptyState, If, ErrorBoundary, renderBlockErrorFallback } from "@shared/ui";
import { usePersonalAnalytics } from "./analytics/usePersonalAnalytics";
import { AnalyticsKpiCards } from "./analytics/AnalyticsKpiCards";
import { ChartType } from "./analytics/AnalyticsChartSwitcher";
import { ProgressSection } from "./analytics/ProgressSection";
import { CalendarEventsSection } from "./analytics/CalendarEventsSection";
import { CategoricalSection } from "./analytics/ui/CategoricalSection";
import { AnalyticsDetailsModal } from "./analytics/lazyDetailsModal";
import type { TAnalyticsDetailsTarget } from "./analytics/detailsModel";
import {
	toTaskPriority,
	toTaskStatus,
	type ICategoricalDatum,
	type PersonalTaskStatus,
} from "./analytics/lib";

export const AnalyticsTab = memo(() => {
	const [statusChartType, setStatusChartType] = useState<ChartType>("bar");
	const [priorityChartType, setPriorityChartType] = useState<ChartType>("bar");
	const [progressChartType, setProgressChartType] = useState<ChartType>("bar");
	const [calEventsChartType, setCalEventsChartType] = useState<ChartType>("area");
	const [detailsTarget, setDetailsTarget] = useState<TAnalyticsDetailsTarget | null>(null);

	const {
		year,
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

	const handleStatusSelect = useCallback((datum: ICategoricalDatum) => {
		const status = toTaskStatus(datum.key);
		if (status) setDetailsTarget({ kind: "tasks", status });
	}, []);

	const handlePrioritySelect = useCallback((datum: ICategoricalDatum) => {
		const priority = toTaskPriority(datum.key);
		if (priority) setDetailsTarget({ kind: "tasks", priority });
	}, []);

	const handleKpiStatusSelect = useCallback((status: PersonalTaskStatus) => {
		setDetailsTarget({ kind: "tasks", status });
	}, []);

	const handleMonthSelect = useCallback(
		(monthNumber: number) => {
			setDetailsTarget({ kind: "events", month: monthNumber, year });
		},
		[year],
	);

	const handleDetailsClose = useCallback(() => setDetailsTarget(null), []);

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
					<AnalyticsKpiCards summary={summary!} onSelectStatus={handleKpiStatusSelect} />

					<ErrorBoundary name="analytics-charts" fallback={renderBlockErrorFallback}>
					<div className="grid! grid-cols-1! lg:grid-cols-2! gap-4!">
						<CategoricalSection
							title="Статус задач"
							data={statusData}
							chartType={statusChartType}
							onChartTypeChange={handleStatusChartChange}
							stroke="var(--th-accent-500)"
							gradId="mainStatusGrad"
							emptyText="Нет задач для отображения статусов"
							onSelect={handleStatusSelect}
						/>

						<CategoricalSection
							title="Приоритет задач"
							data={priorityData}
							chartType={priorityChartType}
							onChartTypeChange={handlePriorityChartChange}
							stroke="#f97316"
							gradId="mainPriorityGrad"
							emptyText="Нет задач для отображения приоритетов"
							onSelect={handlePrioritySelect}
						/>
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
						onSelectMonth={handleMonthSelect}
					/>
					</ErrorBoundary>
				</motion.div>
			</If>

			<If is={detailsTarget !== null}>
				<Suspense fallback={null}>
					<AnalyticsDetailsModal target={detailsTarget} onClose={handleDetailsClose} />
				</Suspense>
			</If>
		</div>
	);
});
