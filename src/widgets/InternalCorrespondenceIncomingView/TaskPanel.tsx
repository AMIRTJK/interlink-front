import React from "react";
import { motion } from "framer-motion";
import { ClipboardList, X, Loader2 } from "lucide-react";
import { useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { If } from "@shared/ui";
import { TaskItemCard, type IAssignmentData } from "./TaskItemCard";

interface IProps {
  onClose: () => void;
  correspondenceId: string | number;
}

export const TaskPanel: React.FC<IProps> = ({ onClose, correspondenceId }) => {
  const docId = String(correspondenceId || "");

  const { data: assignmentsData, isLoading: loadingAssignments } = useGetQuery({
    url: docId ? ApiRoutes.INTERNAL_ASSIGNMENTS.replace(":id", docId) : "",
    useToken: true,
    options: { enabled: !!docId },
  });

  const assignmentsList: IAssignmentData[] =
    assignmentsData?.data?.items ||
    assignmentsData?.data?.assignments ||
    assignmentsData?.items ||
    (Array.isArray(assignmentsData?.data) ? assignmentsData.data : []);

  return (
    <motion.div
      initial={{ x: 12, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 12, opacity: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="ui-glass-overlay absolute w-84 bg-white shadow-2xl rounded-2xl border border-slate-200 z-[500] flex flex-col overflow-hidden dark:bg-th-raised dark:border-th-high"
      style={{
        right: "calc(100% + 12px)",
        top: 10,
        maxHeight: "var(--icc-panel-max-h, calc(100vh - 140px))",
      }}
    >
      <div className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-th-high">
        <div className="flex items-center gap-2">
          <ClipboardList size={16} className="text-th-accent-500" />
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {`Поручения (${assignmentsList.length})`}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            aria-label="Закрыть"
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer dark:hover:text-slate-300 dark:hover:bg-th-high"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0 custom-scrollbar">
          <If is={loadingAssignments && assignmentsList.length === 0}>
            <div className="flex items-center justify-center py-10 text-slate-400 gap-2 text-xs">
              <Loader2 size={16} className="animate-spin text-th-accent-500" />
              <span>Загрузка поручений...</span>
            </div>
          </If>

          <If is={!loadingAssignments && assignmentsList.length === 0}>
            <div className="text-center py-10 text-slate-400 text-xs">
              Назначенных поручений пока нет
            </div>
          </If>

          {assignmentsList.map((item) => (
            <TaskItemCard key={item.id} item={item} />
          ))}
      </div>
    </motion.div>
  );
};
