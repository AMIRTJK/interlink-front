import { useState, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer } from "recharts";
import { Loader, EmptyState, If } from "@shared/ui";
import { usePersonalAnalytics } from "./analytics/usePersonalAnalytics";
import { AnalyticsKpiCards } from "./analytics/AnalyticsKpiCards";
import { AnalyticsChartSwitcher, ChartType } from "./analytics/AnalyticsChartSwitcher";
import {
	CategoricalChart,
	ProgressChart,
	CalendarEventsChart,
	CALENDAR_PIE_COLORS,
} from "./analytics/AnalyticsCharts";

export const AnalyticsTab = memo(() => {
	const [statusChartType, setStatusChartType] = useState<ChartType>("bar");
	const [priorityChartType, setPriorityChartType] = useState<ChartType>("bar");
	const [progressChartType, setProgressChartType] = useState<ChartType>("area");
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
									<ResponsiveContainer width="100%" height={220}>
										<CategoricalChart type={statusChartType} data={statusData} stroke="var(--th-accent-500)" gradId="mainStatusGrad" />
									</ResponsiveContainer>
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
									<ResponsiveContainer width="100%" height={220}>
										<CategoricalChart type={priorityChartType} data={priorityData} stroke="#f97316" gradId="mainPriorityGrad" />
									</ResponsiveContainer>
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

					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.2 }}
						className="rounded-3xl! bg-white/70! dark:bg-th-raised/90! backdrop-blur-sm! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! p-5!"
					>
						<div className="flex! items-center! justify-between! mb-4!">
							<h3 className="text-sm! font-bold! text-zinc-700! dark:text-zinc-200!">
								Прогресс выполнения
							</h3>
							<AnalyticsChartSwitcher current={progressChartType} onChange={handleProgressChartChange} />
						</div>
						<AnimatePresence mode="wait">
							<motion.div key={progressChartType} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
								<ResponsiveContainer width="100%" height={220}>
									<ProgressChart type={progressChartType} data={progressData} />
								</ResponsiveContainer>
							</motion.div>
						</AnimatePresence>
					</motion.div>

					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.2 }}
						className="rounded-3xl! bg-white/70! dark:bg-th-raised/90! backdrop-blur-sm! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! p-5!"
					>
						<div className="flex! items-center! justify-between! mb-4!">
							<h3 className="text-sm! font-bold! text-zinc-700! dark:text-zinc-200!">
								События календаря
							</h3>
							<AnalyticsChartSwitcher current={calEventsChartType} onChange={handleCalEventsChartChange} />
						</div>
						<AnimatePresence mode="wait">
							<motion.div key={calEventsChartType} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
								{calEventsChartType === "pie" ? (
									(() => {
										const total = calEventsData.reduce((sum, d) => sum + d.count, 0);
										const activeMonths = calEventsData
											.map((entry, idx) => ({
												...entry,
												color: CALENDAR_PIE_COLORS[idx % CALENDAR_PIE_COLORS.length],
											}))
											.filter((entry) => entry.count > 0);

										return (
											<div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-1">
												<div className="relative w-full sm:w-[240px] shrink-0">
													<ResponsiveContainer width="100%" height={220}>
														<CalendarEventsChart type="pie" data={calEventsData} />
													</ResponsiveContainer>
													<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
														<span className="text-2xl font-black text-zinc-800 dark:text-zinc-100 leading-none tabular-nums">
															{total}
														</span>
														<span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 mt-1">
															событий
														</span>
													</div>
												</div>

												<div
													className="w-full sm:max-w-xs flex flex-col gap-2.5 max-h-[220px] overflow-y-auto pr-1"
													style={{ scrollbarWidth: "auto" }}
												>
													{activeMonths.length > 0 ? (
														activeMonths.map((entry) => {
															const pct = total > 0 ? Math.round((entry.count / total) * 100) : 0;
															return (
																<div
																	key={entry.month}
																	className="flex flex-col gap-1.5 p-2.5 rounded-2xl bg-zinc-50/70 dark:bg-th-base/50 border border-zinc-200/60 dark:border-th-high/40"
																>
																	<div className="flex items-center justify-between gap-3 text-xs">
																		<div className="flex items-center gap-2 min-w-0">
																			<span
																				className="w-2.5 h-2.5 rounded-full shrink-0"
																				style={{ backgroundColor: entry.color }}
																			/>
																			<span className="font-semibold text-zinc-700 dark:text-zinc-200 truncate">
																				{entry.fullMonth}
																			</span>
																		</div>
																		<div className="flex items-center gap-2 shrink-0 tabular-nums">
																			<span className="font-bold text-zinc-800 dark:text-zinc-100">
																				{entry.count}
																			</span>
																			<span className="text-zinc-400 dark:text-zinc-500 text-[11px]">
																				({pct}%)
																			</span>
																		</div>
																	</div>
																	<div className="h-1.5 w-full rounded-full bg-zinc-200/70 dark:bg-th-high/60 overflow-hidden">
																		<div
																			className="h-full rounded-full transition-all duration-300"
																			style={{ width: `${pct}%`, backgroundColor: entry.color }}
																		/>
																	</div>
																</div>
															);
														})
													) : (
														<p className="text-xs text-zinc-400 dark:text-zinc-500 py-2">
															Нет событий за период
														</p>
													)}
												</div>
											</div>
										);
									})()
								) : (
									<ResponsiveContainer width="100%" height={220}>
										<CalendarEventsChart type={calEventsChartType} data={calEventsData} />
									</ResponsiveContainer>
								)}
							</motion.div>
						</AnimatePresence>
					</motion.div>
				</motion.div>
			</If>
		</div>
	);
});
