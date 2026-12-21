import type { Priority, TaskStatus } from "../../model/types";

export const getPriorityBadge = (priority: Priority) => {
	switch (priority) {
		case "critical":
			return {
				label: "Критический",
				dotBg: "bg-rose-500",
				pillClass:
					"bg-rose-50 dark:bg-rose-950/40 border-rose-200/70 dark:border-rose-900/50 text-rose-700 dark:text-rose-300",
			};
		case "high":
			return {
				label: "Высокий",
				dotBg: "bg-amber-500",
				pillClass:
					"bg-amber-50 dark:bg-amber-950/40 border-amber-200/70 dark:border-amber-900/50 text-amber-700 dark:text-amber-300",
			};
		case "medium":
			return {
				label: "Средний",
				dotBg: "bg-blue-500",
				pillClass:
					"bg-th-accent-50 dark:bg-th-accent-950/40 border-th-accent-200/70 dark:border-th-accent-900/50 text-th-accent-700 dark:text-th-accent-300",
			};
		case "low":
		default:
			return {
				label: "Низкий",
				dotBg: "bg-slate-400",
				pillClass:
					"bg-slate-50 dark:bg-th-raised border-slate-200 dark:border-th-high text-slate-600 dark:text-slate-300",
			};
	}
};

export const getStatusBadge = (status: TaskStatus) => {
	switch (status) {
		case "overdue":
			return {
				label: "Просрочена",
				dotBg: "bg-rose-500",
				pillClass:
					"bg-rose-50 dark:bg-rose-950/40 border-rose-200/70 dark:border-rose-900/50 text-rose-600 dark:text-rose-400",
			};
		case "completed":
			return {
				label: "Завершена",
				dotBg: "bg-emerald-500",
				pillClass:
					"bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/70 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400",
			};
		case "review":
			return {
				label: "На проверке",
				dotBg: "bg-amber-600",
				pillClass:
					"bg-amber-50 dark:bg-amber-950/40 border-amber-200/70 dark:border-amber-900/50 text-amber-700 dark:text-amber-400",
			};
		case "in_progress":
			return {
				label: "В работе",
				dotBg: "bg-blue-500",
				pillClass:
					"bg-th-accent-50 dark:bg-th-accent-950/40 border-th-accent-200/70 dark:border-th-accent-900/50 text-th-accent-600 dark:text-th-accent-400",
			};
		case "new":
		default:
			return {
				label: "Новая",
				dotBg: "bg-sky-500",
				pillClass:
					"bg-sky-50 dark:bg-sky-950/40 border-sky-200/70 dark:border-sky-900/50 text-sky-600 dark:text-sky-400",
			};
	}
};
