import { lazy, Suspense, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Loader, EmptyState, ErrorBoundary, renderBlockErrorFallback } from "@shared/ui";
import { useFilesAnalytics } from "./useFilesAnalytics";
import { FilesKpiCards } from "./FilesKpiCards";
import { FilesFolderBreakdown } from "./FilesFolderBreakdown";
import { FilesRecentList } from "./FilesRecentList";
import { FilesLargestList } from "./FilesLargestList";
import { IFilesAnalyticsStorage } from "./analyticsModel";
import { formatBytes } from "./lib";
import { AnalyticsSegment, type ISegmentOption } from "./AnalyticsSegment";

// Графики отдельно от вкладки: recharts тяжёлый, а запрос данных и показатели
// не должны его ждать.
const FilesTypeChart = lazy(() =>
	import("./FilesTypeChart").then((m) => ({ default: m.FilesTypeChart })),
);
const FilesVolumeChart = lazy(() =>
	import("./FilesVolumeChart").then((m) => ({ default: m.FilesVolumeChart })),
);

const CHART_FALLBACK = (
	<div className="rounded-3xl bg-white/70 dark:bg-th-raised/90 ui-glass border border-zinc-200 dark:border-th-high/50 p-5 min-h-[352px] flex items-center justify-center">
		<Loader />
	</div>
);

const PERIOD_OPTIONS: ISegmentOption[] = [
	{ value: 3, label: "3 мес" },
	{ value: 6, label: "6 мес" },
	{ value: 12, label: "12 мес" },
	{ value: 24, label: "24 мес" },
];

const LIMIT_OPTIONS: ISegmentOption[] = [
	{ value: 5, label: "5" },
	{ value: 10, label: "10" },
	{ value: 15, label: "15" },
	{ value: 20, label: "20" },
];

const StorageCard = ({ storage }: { storage: IFilesAnalyticsStorage }) => {
	const pct = storage.used_pct;
	const used = storage.used_bytes_human || formatBytes(storage.used_bytes);
	const total = storage.total_bytes_human || formatBytes(storage.total_bytes);
	const free = storage.free_bytes_human || formatBytes(storage.free_bytes);

	return (
		<div className="rounded-3xl bg-white/70 dark:bg-th-raised/90 backdrop-blur-sm ui-glass border border-zinc-200 dark:border-th-high/50 p-5 flex flex-col justify-between min-h-[320px]">
			<div>
				<h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-200 mb-2">
					Использование диска
				</h3>
				<p className="text-[11px] text-slate-400 dark:text-zinc-500 mb-6">
					Статистика дискового пространства
				</p>
				<div className="relative flex items-center justify-center h-28 w-28 mx-auto mb-6">
					<svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
						<path
							className="text-slate-100 dark:text-slate-800"
							strokeWidth="3"
							stroke="currentColor"
							fill="none"
							d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
						/>
						<path
							className="text-th-accent-600 dark:text-th-accent-400"
							strokeWidth="3.2"
							strokeDasharray={`${pct}, 100`}
							strokeLinecap="round"
							stroke="currentColor"
							fill="none"
							d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
						/>
					</svg>
					<div className="absolute flex flex-col items-center justify-center">
						<span className="text-xl font-black text-slate-700 dark:text-zinc-200">
							{pct}%
						</span>
						<span className="text-[9px] font-bold text-slate-400">Занято</span>
					</div>
				</div>
			</div>
			<div className="space-y-2 border-t border-slate-100/60 dark:border-th-raised/60 pt-4">
				<div className="flex justify-between text-xs">
					<span className="text-slate-500 dark:text-zinc-400 font-semibold">Занято</span>
					<span className="text-slate-700 dark:text-zinc-200 font-bold">{used}</span>
				</div>
				<div className="flex justify-between text-xs">
					<span className="text-slate-500 dark:text-zinc-400 font-semibold">Свободно</span>
					<span className="text-slate-700 dark:text-zinc-200 font-bold">{free}</span>
				</div>
				<div className="flex justify-between text-xs">
					<span className="text-slate-500 dark:text-zinc-400 font-semibold">Всего места</span>
					<span className="text-slate-700 dark:text-zinc-200 font-bold">{total}</span>
				</div>
			</div>
		</div>
	);
};

export const FilesAnalytics = () => {
	const [months, setMonths] = useState(12);
	const [limit, setLimit] = useState(5);

	const analyticsParams = useMemo(() => ({ months, limit }), [months, limit]);
	const { data, isLoading, isFetching, isError } = useFilesAnalytics(analyticsParams);

	if (isLoading && !data) {
		return (
			<div className="flex justify-center items-center min-h-[440px]">
				<Loader />
			</div>
		);
	}

	if (isError || !data) {
		return (
			<div className="flex justify-center items-center min-h-[440px]">
				<EmptyState
					title="Не удалось загрузить аналитику"
					description="Проверьте подключение и попробуйте обновить данные."
				/>
			</div>
		);
	}

	return (
		<motion.div
			initial={{ y: 8 }}
			animate={{ y: 0 }}
			transition={{ duration: 0.25, ease: "easeOut" }}
			className="flex flex-col gap-5 pb-6"
		>
			<div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 bg-white/40 dark:bg-th-raised/90 p-2.5 rounded-2xl ui-glass border border-zinc-200 dark:border-th-high/50">
				<AnalyticsSegment label="Период" value={months} options={PERIOD_OPTIONS} onChange={setMonths} />
				<AnalyticsSegment label="Лимит файлов" value={limit} options={LIMIT_OPTIONS} onChange={setLimit} />
			</div>

			<div className={`flex flex-col gap-5 transition-opacity duration-200 ${isFetching ? "opacity-60" : "opacity-100"}`}>
				<FilesKpiCards summary={data.summary} />

				<ErrorBoundary name="files-charts" fallback={renderBlockErrorFallback}>
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
						<Suspense fallback={CHART_FALLBACK}>
							<FilesTypeChart typeBreakdown={data.type_breakdown} />
						</Suspense>
						<Suspense fallback={CHART_FALLBACK}>
							<FilesVolumeChart uploadActivity={data.upload_activity} />
						</Suspense>
					</div>
				</ErrorBoundary>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
					<StorageCard storage={data.storage} />
					<FilesFolderBreakdown folderBreakdown={data.folder_breakdown} />
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
					<FilesRecentList recentFiles={data.recent_files} />
					<FilesLargestList largestFiles={data.largest_files} />
				</div>
			</div>
		</motion.div>
	);
};
