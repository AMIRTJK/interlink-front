import { motion } from "framer-motion";
import { MoreVertical } from "lucide-react";
import { Dropdown } from "antd";
import { If } from "@shared/ui/If";
import type { IPersonalTask, TPriority, TTaskStatus } from "../model/types";
import { formatDueDate, getCountdown, getTaskProgress, isTaskOverdue } from "../lib/helpers";

interface IProps {
  task: IPersonalTask;
  onOpen: (task: IPersonalTask) => void;
  onEdit: (task: IPersonalTask) => void;
  onDelete: (id: number) => void;
  userName: string;
}

const PRIORITY_BADGES = {
  critical: { bg: "bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400", dot: "bg-red-500", label: "Критичный" },
  high: { bg: "bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400", dot: "bg-orange-500", label: "Высокий" },
  medium: { bg: "bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400", dot: "bg-amber-500", label: "Средний" },
  low: { bg: "bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400", dot: "bg-green-500", label: "Низкий" },
};

const STATUS_BADGES = {
  new: { bg: "bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400", dot: "bg-blue-500", label: "Новая" },
  in_progress: { bg: "bg-indigo-100 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400", dot: "bg-indigo-500", label: "В работе" },
  review: { bg: "bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400", dot: "bg-purple-500", label: "На ревью" },
  completed: { bg: "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400", dot: "bg-emerald-500", label: "Завершена" },
  overdue: { bg: "bg-rose-100 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400", dot: "bg-rose-500", label: "Просрочена" },
};

export const TaskRow = ({ task, onOpen, onEdit, onDelete, userName }: IProps) => {
  const pBadge = PRIORITY_BADGES[task.priority] || PRIORITY_BADGES.medium;
  const sBadge = STATUS_BADGES[task.status] || STATUS_BADGES.new;
  const countMeta = getCountdown(task.due_date);
  const progress = getTaskProgress(task);
  const isOverdue = isTaskOverdue(task);
  // Срок на сегодня бэкенд просрочкой не считает, хотя локальный отсчёт уже закончился.
  const dueText = countMeta.type === "overdue" ? "Срок сегодня" : countMeta.text;

  const getInitials = (name: string) => {
    const parts = name.split(" ");
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase();
  };

  const menuItems = [
    { key: "edit", label: "Редактировать", onClick: () => onEdit(task) },
    { key: "delete", label: "Удалить", danger: true, onClick: () => onDelete(task.id) },
  ];

  return (
    <motion.tr
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={() => onOpen(task)}
      className="group border-b border-zinc-100 dark:border-th-raised hover:bg-th-accent-50/40 dark:hover:bg-th-accent-900/10 transition-all duration-150 cursor-pointer"
    >

      <td className="px-4 py-3.5 align-top">
        <span className="text-xs font-mono font-semibold text-zinc-400 dark:text-zinc-500">TSK-{task.id}</span>
      </td>

      <td className="px-4 py-3.5 align-top min-w-[240px]">
        <div className="font-semibold text-sm text-zinc-800 dark:text-zinc-100 leading-snug">{task.title}</div>
        <div className="flex flex-wrap gap-1 mt-1.5">
          {task.tags?.slice(0, 3).map((tag) => (
            <span key={tag} className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-100 dark:bg-th-raised text-zinc-500 dark:text-zinc-400">
              #{tag}
            </span>
          ))}
        </div>
      </td>

      <td className="px-4 py-3.5 align-top">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${pBadge.bg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${pBadge.dot}`} /> {pBadge.label}
        </span>
      </td>

      <td className="px-4 py-3.5 align-top">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${sBadge.bg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${sBadge.dot}`} /> {sBadge.label}
        </span>
      </td>

      <td className="px-4 py-3.5 align-top min-w-[140px]">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-zinc-200 dark:bg-th-high overflow-hidden">
            <div className={`h-full rounded-full ${isOverdue ? "bg-red-500" : "bg-emerald-500"}`} style={{ width: `${progress}%` }} />
          </div>
          <span className="text-xs font-mono font-semibold text-zinc-500 dark:text-zinc-400 w-8 text-right">{progress}%</span>
        </div>
      </td>

      <td className="px-4 py-3.5 align-top min-w-[160px]">
        <If is={task.status === "completed"}>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400">
            <span>✓</span><span>Завершено</span>
          </span>
        </If>
        <If is={task.status !== "completed"}>
          <If is={isOverdue}>
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-bold bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400">
              <span className="relative flex h-2 w-2 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <span>Просрочено</span>
            </span>
          </If>
          <If is={!isOverdue && !!dueText}>
            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-bold bg-zinc-100 dark:bg-th-raised text-zinc-500 dark:text-zinc-400">
              <span>●</span><span>{dueText}</span>
            </span>
          </If>
        </If>
      </td>

      <td className="px-4 py-3.5 align-top relative text-right" onClick={(e) => e.stopPropagation()}>
        <Dropdown menu={{ items: menuItems }} trigger={["click"]}>
          <button className="p-1.5 rounded-lg text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-150 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-th-high border-0 bg-transparent cursor-pointer flex items-center justify-center">
            <MoreVertical size={16} />
          </button>
        </Dropdown>
      </td>
    </motion.tr>
  );
};
