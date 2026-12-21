import { Search } from "lucide-react";
import { Pagination as AntPagination, ConfigProvider } from "antd";
import { If } from "@shared/ui";
import type { Task } from "../model/types";
import type { Pagination } from "../model/api";
import { TaskListRow } from "./taskListView/TaskListRow";

// Обычный размер (32px, отступ 8px): в size="small" кнопки 24px и стоят вплотную.
// Цвета — из глобальной темы antd, здесь только форма.
const PAGINATION_THEME = { token: { borderRadius: 10, fontSize: 12 } };

interface TaskListViewProps {
	tasks: Task[];
	pagination: Pagination;
	page: number;
	onPageChange: (page: number) => void;
	isLoading?: boolean;
	onOpenTask: (task: Task) => void;
}

export const TaskListView = ({
	tasks,
	pagination,
	page,
	onPageChange,
	isLoading,
	onOpenTask,
}: TaskListViewProps) => {
	const totalPages = Math.max(1, pagination.lastPage);
	const safePage = Math.min(Math.max(1, page), totalPages);
	const rangeStart =
		pagination.total === 0 ? 0 : (safePage - 1) * pagination.perPage + 1;
	const rangeEnd = Math.min(
		pagination.total,
		(safePage - 1) * pagination.perPage + tasks.length,
	);

	return (
		<div className="ui-glass bg-white/90 dark:bg-th-base/90 backdrop-blur-2xl border border-slate-100 dark:border-white/10 rounded-3xl p-5 shadow-xl shadow-purple-100/40 dark:shadow-none flex flex-col min-h-[500px]">
			<div className="flex-1 overflow-x-auto">
				<table className="w-full text-center border-separate border-spacing-y-2.5 min-w-[1140px]">
					<thead>
						<tr className="text-[11px] font-black uppercase tracking-wider text-purple-900 dark:text-purple-300">
							<th className="px-3 py-2 w-[8%] text-center">КОД</th>
							<th className="px-3 py-2 w-[18%] text-center">НАЗВАНИЕ</th>
							<th className="px-3 py-2 w-[19%] text-left">ИСПОЛНИТЕЛЬ</th>
							<th className="px-3 py-2 w-[17%] text-left">СОЗДАТЕЛЬ</th>
							<th className="px-3 py-2 w-[11%] text-center">ПРИОРИТЕТ</th>
							<th className="px-3 py-2 w-[11%] text-center">СТАТУС</th>
							<th className="px-3 py-2 w-[8%] text-center">СРОК</th>
							<th className="px-3 py-2 w-[8%] text-center">ОБРАТНЫЙ ОТСЧЁТ</th>
						</tr>
					</thead>
					<tbody>
						<If is={tasks.length > 0}>
							{tasks?.map((task) => (
								<TaskListRow key={task.id} task={task} onOpenTask={onOpenTask} />
							))}
						</If>

						<If is={tasks.length === 0}>
							<tr>
								<td colSpan={8} className="py-16 text-center">
									<div className="flex flex-col items-center gap-2">
										<div className="w-12 h-12 bg-slate-100 dark:bg-th-raised rounded-full flex items-center justify-center text-slate-300">
											<Search size={24} />
										</div>
										<p className="text-slate-500 dark:text-slate-400 font-bold text-sm">
											{isLoading ? "Загрузка задач..." : "Ничего не найдено"}
										</p>
									</div>
								</td>
							</tr>
						</If>
					</tbody>
				</table>
			</div>

			{/* Pagination Footer */}
			<div className="pt-4 px-2 flex flex-wrap items-center justify-between gap-3 text-xs font-bold text-slate-400 border-t border-slate-100 dark:border-white/10 mt-2">
				<p>
					Показано {rangeStart}–{rangeEnd} из {pagination.total} задач
				</p>
				<If is={pagination.total > 0}>
					<ConfigProvider
						theme={PAGINATION_THEME}
					>
						<AntPagination
							current={safePage}
							total={pagination.total}
							pageSize={pagination.perPage}
							onChange={onPageChange}
							showSizeChanger={false}
							hideOnSinglePage
						/>
					</ConfigProvider>
				</If>
			</div>
		</div>
	);
};
