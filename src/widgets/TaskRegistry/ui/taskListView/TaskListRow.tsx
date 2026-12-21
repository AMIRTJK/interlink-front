import { cn } from "@shared/lib";
import { If, Tooltip } from "@shared/ui";
import type { Task } from "../../model/types";
import { formatDueDate } from "../../lib/helpers";
import { LiveCountdown } from "../Countdown";
import { TaskCreatorCell } from "../TaskCreatorCell";
import { getPriorityBadge, getStatusBadge } from "./taskBadges";
import { TaskAssigneeCell } from "./TaskAssigneeCell";

interface IProps {
	task: Task;
	onOpenTask: (task: Task) => void;
}

export const TaskListRow = ({ task, onOpenTask }: IProps) => {
	const priorityBadge = getPriorityBadge(task.priority);
	const statusBadge = getStatusBadge(task.status);
	const formattedDate = task.dueDate ? formatDueDate(task.dueDate) : "—";

	return (
		<tr
			onClick={() => onOpenTask(task)}
			className="ui-glass-soft bg-white dark:bg-th-raised/80 hover:bg-slate-50/90 dark:hover:bg-th-raised border border-slate-200/60 dark:border-white/10 rounded-2xl shadow-xs transition-all duration-150 cursor-pointer group"
		>
			{/* CODE */}
			<td className="px-3 py-3.5 rounded-l-2xl text-center">
				<Tooltip title={task.id} placement="top">
					<span className="text-xs font-bold text-th-accent-600 dark:text-th-accent-400 group-hover:underline truncate block">
						{task.id}
					</span>
				</Tooltip>
			</td>

			{/* TITLE */}
			<td className="px-3 py-3.5 text-center">
				<Tooltip title={task.title} placement="top">
					<div className="inline-flex items-center justify-center min-w-[125px] max-w-[220px] h-[34px] bg-slate-100/70 dark:bg-th-base/60 border border-slate-200/50 dark:border-white/10 rounded-2xl px-3 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-default">
						<span className="truncate">
							{task.title}
						</span>
					</div>
				</Tooltip>
			</td>

			{/* ASSIGNEE */}
			<TaskAssigneeCell task={task} />

			<td className="px-3 py-3.5 text-left">
				<TaskCreatorCell creator={task.creator} />
			</td>

			{/* PRIORITY */}
			<td className="px-3 py-3.5 text-center">
				<Tooltip title={priorityBadge.label} placement="top">
					<div
						className={cn(
							"inline-flex items-center justify-center gap-1.5 min-w-[115px] h-[32px] rounded-2xl border text-xs font-bold shadow-2xs cursor-default px-3",
							priorityBadge.pillClass,
						)}
					>
						<span
							className={cn(
								"w-2 h-2 rounded-full shrink-0",
								priorityBadge.dotBg,
							)}
						/>
						<span className="truncate">{priorityBadge.label}</span>
					</div>
				</Tooltip>
			</td>

			{/* STATUS */}
			<td className="px-3 py-3.5 text-center">
				<Tooltip title={statusBadge.label} placement="top">
					<div
						className={cn(
							"inline-flex items-center justify-center gap-1.5 min-w-[115px] h-[32px] rounded-2xl border text-xs font-bold shadow-2xs cursor-default px-3",
							statusBadge.pillClass,
						)}
					>
						<span
							className={cn(
								"w-2 h-2 rounded-full shrink-0",
								statusBadge.dotBg,
							)}
						/>
						<span className="truncate">{statusBadge.label}</span>
					</div>
				</Tooltip>
			</td>

			{/* DUE DATE */}
			<td className="px-3 py-3.5 text-center">
				<Tooltip title={task.dueDate ? formattedDate : "Срок не указан"} placement="top">
					<div className="inline-flex items-center justify-center min-w-[110px] h-[32px] bg-slate-100/70 dark:bg-th-base/60 border border-slate-200/50 dark:border-white/10 rounded-2xl px-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-default">
						<span className="truncate">
							{formattedDate}
						</span>
					</div>
				</Tooltip>
			</td>

			{/* COUNTDOWN */}
			<td className="px-3 py-3.5 rounded-r-2xl text-center">
				<If is={Boolean(task.dueDate)}>
					<LiveCountdown dueDate={task.dueDate!} />
				</If>
			</td>
		</tr>
	);
};
