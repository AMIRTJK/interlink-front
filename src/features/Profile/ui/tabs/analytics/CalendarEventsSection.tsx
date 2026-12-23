import { memo, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer } from "recharts";
import { ChartEmptyState } from "@shared/ui";
import { cn } from "@shared/lib";
import { AnalyticsChartSwitcher, ChartType } from "./AnalyticsChartSwitcher";
import { CalendarEventsChart } from "./CalendarEventsChart";
import { CALENDAR_PIE_COLORS } from "./chartConstants";
import { formatEventsWord } from "./eventsWord";
import type { IMonthlyDatum } from "./lib";

interface IProps {
	chartType: ChartType;
	onChartTypeChange: (v: ChartType) => void;
	data: IMonthlyDatum[];
	// Клик по месяцу (график или строка легенды) открывает список его событий.
	onSelectMonth?: (monthNumber: number) => void;
}

export const CalendarEventsSection = memo(
	({ chartType, onChartTypeChange, data, onSelectMonth }: IProps) => {
		const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

		const { total, activeMonths } = useMemo(() => {
			let sum = 0;
			const active = data
				.map((entry, idx) => {
					sum += entry.count;
					return {
						...entry,
						color:
							CALENDAR_PIE_COLORS[idx % CALENDAR_PIE_COLORS.length] ??
							CALENDAR_PIE_COLORS[0],
					};
				})
				.filter((entry) => entry.count > 0);
			return { total: sum, activeMonths: active };
		}, [data]);

		const hoveredEntry = useMemo(
			() => activeMonths.find((entry) => entry.month === hoveredMonth) ?? null,
			[activeMonths, hoveredMonth],
		);

		const centerValue = hoveredEntry ? hoveredEntry.count : total;
		const centerLabel = hoveredEntry
			? hoveredEntry.fullMonth
			: formatEventsWord(total);

		return (
			<motion.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.2 }}
				className="ui-glass-tint rounded-3xl! bg-[#edf1f9]/60! dark:bg-th-raised/60! border-0! shadow-sm! shadow-slate-200/70! dark:shadow-none! p-4! sm:p-5!"
			>
				<div className="relative! flex! items-center! justify-center! min-h-[28px]! mb-2!">
					<div className="flex! flex-wrap! items-center! justify-center! gap-2.5! px-20!">
						<h3 className="text-base! font-bold! text-slate-900! dark:text-slate-100! m-0! text-center!">
							События календаря
						</h3>
						{total > 0 && (
							<span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#dde4f2] dark:bg-th-high/70 text-slate-700 dark:text-slate-200 tabular-nums">
								Всего: {total}
							</span>
						)}
					</div>
					<div className="absolute! right-0! top-1/2! -translate-y-1/2!">
						<AnalyticsChartSwitcher
							current={chartType}
							onChange={onChartTypeChange}
						/>
					</div>
				</div>

				<AnimatePresence mode="wait">
					<motion.div
						key={chartType}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.15 }}
					>
						{total === 0 ? (
							<ChartEmptyState text="Нет событий за период" />
						) : chartType === "pie" ? (
							<div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10 py-1">
								<div
									className="relative flex items-center justify-center w-[216px] h-[216px] shrink-0 [&_.recharts-sector]:outline-none! [&_.recharts-wrapper]:outline-none!"
									onMouseLeave={() => setHoveredMonth(null)}
								>
									<CalendarEventsChart
										type="pie"
										data={data}
										pieData={activeMonths}
										activeMonth={hoveredMonth}
										onHoverMonth={setHoveredMonth}
										onSelectMonth={onSelectMonth}
									/>
									<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
										<span className="text-2xl font-extrabold tracking-tight text-zinc-800 dark:text-slate-100 leading-none tabular-nums">
											{centerValue}
										</span>
										<span className="text-[11px] font-medium text-zinc-500 dark:text-slate-400 mt-1 max-w-[112px] truncate">
											{centerLabel}
										</span>
									</div>
								</div>

								<div
									className="w-full sm:w-[300px] md:w-[340px] flex flex-col gap-1.5 max-h-[228px] overflow-y-auto pr-1"
									onMouseLeave={() => setHoveredMonth(null)}
								>
									{activeMonths.map((entry) => {
										const pct = total > 0 ? Math.round((entry.count / total) * 100) : 0;
										const isActive = hoveredMonth === entry.month;
										const isDimmed = Boolean(hoveredMonth && !isActive);

										return (
											<button
												key={entry.month}
												type="button"
												aria-label={`Показать события: ${entry.fullMonth}`}
												onMouseEnter={() => setHoveredMonth(entry.month)}
												onClick={() => onSelectMonth?.(entry.monthNumber)}
												className={cn(
													"w-full text-left flex flex-col gap-1.5 px-3 py-2 rounded-xl border transition-[background-color,border-color,opacity] duration-150",
													onSelectMonth ? "cursor-pointer" : "cursor-default",
													isActive
														? "bg-zinc-100/90 dark:bg-th-high/45 border-zinc-300/80 dark:border-th-higher/60"
														: "bg-zinc-50/70 dark:bg-th-base/45 border-zinc-200/60 dark:border-th-high/35 hover:bg-zinc-100/80 dark:hover:bg-th-high/35",
													isDimmed ? "opacity-60" : "opacity-100",
												)}
											>
												<div className="flex items-center justify-between gap-3 text-xs">
													<div className="flex items-center gap-2 min-w-0">
														<span
															className="w-2 h-2 rounded-full shrink-0"
															style={{ backgroundColor: entry.color }}
														/>
														<span className="font-medium text-zinc-700 dark:text-slate-200 truncate">
															{entry.fullMonth}
														</span>
													</div>
													<div className="flex items-center gap-2 shrink-0 tabular-nums">
														<span className="font-semibold text-zinc-800 dark:text-slate-100">
															{entry.count}
														</span>
														<span className="text-[11px] font-medium text-zinc-400 dark:text-slate-400 w-8 text-right">
															{pct}%
														</span>
													</div>
												</div>
												<div className="h-1 w-full rounded-full bg-zinc-200/70 dark:bg-th-high/50 overflow-hidden">
													<div
														className="h-full rounded-full transition-[width] duration-300"
														style={{ width: `${pct}%`, backgroundColor: entry.color }}
													/>
												</div>
											</button>
										);
									})}
								</div>
							</div>
						) : (
							<ResponsiveContainer width="100%" height={220}>
								<CalendarEventsChart
									type={chartType}
									data={data}
									onSelectMonth={onSelectMonth}
								/>
							</ResponsiveContainer>
						)}
					</motion.div>
				</AnimatePresence>
			</motion.div>
		);
	},
);
