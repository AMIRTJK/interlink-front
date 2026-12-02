import { memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer } from "recharts";
import { BarChart3 } from "lucide-react";
import { AnalyticsChartSwitcher, ChartType } from "./AnalyticsChartSwitcher";
import { ProgressChart } from "./AnalyticsCharts";
import type { IProgressDatum } from "./lib";

interface IProps {
	chartType: ChartType;
	onChartTypeChange: (v: ChartType) => void;
	data: IProgressDatum[];
	avgProgress?: number;
}

export const ProgressSection = memo(
	({ chartType, onChartTypeChange, data, avgProgress }: IProps) => {
		const computedAvg =
			avgProgress ??
			(data.length > 0
				? Math.round(data.reduce((sum, d) => sum + d.progress, 0) / data.length)
				: 0);

		return (
			<motion.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				transition={{ duration: 0.2 }}
				className="rounded-3xl! bg-white/70! dark:bg-th-raised/90! backdrop-blur-sm! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! p-5!"
			>
				<div className="flex! items-center! justify-between! gap-3! mb-4!">
					<div className="flex! items-center! gap-2.5!">
						<h3 className="text-sm! font-bold! text-zinc-700! dark:text-zinc-200! m-0!">
							Прогресс выполнения
						</h3>
						{data.length > 0 && (
							<span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-100 dark:bg-th-high/60 text-zinc-600 dark:text-slate-300 tabular-nums">
								Средний: {computedAvg}%
							</span>
						)}
					</div>
					<AnalyticsChartSwitcher current={chartType} onChange={onChartTypeChange} />
				</div>

				{data.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-[220px] text-center gap-2">
						<span className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-th-base/60 flex items-center justify-center text-zinc-400 dark:text-slate-500">
							<BarChart3 size={20} />
						</span>
						<p className="text-xs text-zinc-500 dark:text-slate-400 m-0">
							Нет задач для отображения прогресса
						</p>
					</div>
				) : (
					<AnimatePresence mode="wait">
						<motion.div
							key={chartType}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.15 }}
							className="h-[220px]"
						>
							{chartType === "pie" ? (
								<div className="flex flex-col sm:flex-row items-center justify-center gap-8 h-full">
									<div className="relative w-full sm:w-[220px] h-[220px] shrink-0">
										<ResponsiveContainer width="100%" height={220}>
											<ProgressChart type="pie" data={data} />
										</ResponsiveContainer>
										<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
											<span className="text-2xl font-black text-zinc-800 dark:text-slate-100 leading-none tabular-nums">
												{computedAvg}%
											</span>
											<span className="text-[11px] font-medium text-zinc-400 dark:text-slate-400 mt-1">
												средний
											</span>
										</div>
									</div>
									<div
										className="w-full sm:max-w-xs flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1"
										style={{ scrollbarWidth: "auto" }}
									>
										{data.map((item) => (
											<div
												key={item.id}
												className="flex flex-col gap-1.5 p-2.5 rounded-2xl bg-zinc-50/70 dark:bg-th-base/50 border border-zinc-200/60 dark:border-th-high/40"
											>
												<div className="flex items-center justify-between gap-2 text-xs">
													<div className="flex items-center gap-2 min-w-0">
														<span
															className="w-2 h-2 rounded-full shrink-0"
															style={{ backgroundColor: item.statusColor }}
														/>
														<span
															className="font-semibold text-zinc-700 dark:text-slate-200 truncate"
															title={item.fullTitle}
														>
															{item.fullTitle}
														</span>
													</div>
													<span className="font-bold text-zinc-800 dark:text-slate-100 shrink-0 tabular-nums">
														{item.progress}%
													</span>
												</div>
												<div className="h-1.5 w-full rounded-full bg-zinc-200/70 dark:bg-th-high/60 overflow-hidden">
													<div
														className="h-full rounded-full transition-all duration-300"
														style={{
															width: `${Math.min(100, Math.max(0, item.progress))}%`,
															backgroundColor: item.progress > 0 ? item.statusColor : "transparent",
														}}
													/>
												</div>
											</div>
										))}
									</div>
								</div>
							) : (
								<ResponsiveContainer width="100%" height={220}>
									<ProgressChart type={chartType} data={data} />
								</ResponsiveContainer>
							)}
						</motion.div>
					</AnimatePresence>
				)}
			</motion.div>
		);
	},
);
