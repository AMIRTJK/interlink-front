import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  User,
  ChevronRight,
  MessageSquare,
  ChevronDown,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { CollapsibleBlock } from "../CollapsibleBlock";
import { DrawerEcpSection } from "./DrawerEcpSection";
import { TASK_TEMPLATES, VISA_STATUSES } from "./model";
import type { TDrawerVisaState } from "./useDrawerVisaState";

interface IProps {
  visa: TDrawerVisaState;
}

export const DrawerVisaBlock = ({ visa }: IProps) => {
  const {
    selectedExecutor,
    taskTemplate,
    setTaskTemplate,
    customTask,
    setCustomTask,
    showTaskEditor,
    setShowTaskEditor,
    dueDate,
    setDueDate,
    visaStatus,
    setVisaStatus,
    showStatusDropdown,
    setShowStatusDropdown,
    ecpApplied,
    setEcpApplied,
    ecpLoading,
    setEcpLoading,
    setShowOrgStructure,
    setShowDSStampAppendix,
  } = visa;

  return (
        <CollapsibleBlock title="Виза" defaultOpen={true}>
          <div className="px-4 py-3.5 space-y-3">
            <div className="border-b border-slate-50 pb-3">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                Исполнитель
              </p>
              <button
                onClick={() => setShowOrgStructure(true)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors text-sm font-medium text-slate-700 dark:bg-th-base dark:border-th-high dark:hover:bg-th-high dark:text-slate-200"
              >
                <span className="flex items-center gap-2">
                  <User size={13} className="text-slate-400" />
                  {selectedExecutor
                    ? selectedExecutor.name
                    : "Выбрать исполнителя"}
                </span>
                <ChevronRight size={13} className="text-slate-400" />
              </button>
            </div>
            <div className="border-b border-slate-50 pb-3">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                Поручение
              </p>
              {!showTaskEditor ? (
                <button
                  onClick={() => setShowTaskEditor(true)}
                  className="w-full flex items-start gap-2 px-3 py-2 bg-th-accent-50 border border-th-accent-100 rounded-lg hover:bg-th-accent-100 transition-colors text-left dark:bg-th-accent-900/35 dark:border-th-accent-800/50"
                >
                  <MessageSquare
                    size={13}
                    className="text-th-accent-500 mt-0.5 flex-shrink-0"
                  />
                  <p className="text-[11px] font-medium text-th-accent-700">
                    {customTask || taskTemplate}
                  </p>
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    {TASK_TEMPLATES.map((template) => (
                      <button
                        key={template}
                        onClick={() => {
                          setTaskTemplate(template);
                          setCustomTask("");
                          setShowTaskEditor(false);
                        }}
                        className="text-[10px] px-2 py-1.5 bg-white border border-slate-200 rounded text-slate-700 hover:bg-slate-50 transition-colors font-medium dark:bg-th-raised dark:border-th-high dark:text-slate-200 dark:hover:bg-th-high"
                      >
                        {template}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="text-[9px] font-semibold text-slate-400 mb-1 block">
                      Свой текст
                    </label>
                    <textarea
                      value={customTask}
                      onChange={(e) => setCustomTask(e.target.value)}
                      placeholder="Введите поручение..."
                      className="w-full text-[11px] text-slate-700 placeholder-slate-400 bg-amber-50/60 border border-amber-100 rounded-lg px-2.5 py-2 resize-none outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-300 transition-all dark:bg-amber-900/35 dark:border-amber-800/50 dark:text-slate-200"
                      rows={2}
                    />
                  </div>
                  <button
                    onClick={() => setShowTaskEditor(false)}
                    className="w-full text-[10px] px-2 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors font-semibold dark:bg-th-high dark:hover:bg-th-higher dark:text-slate-300"
                  >
                    Готово
                  </button>
                </div>
              )}
            </div>
            <div className="border-b border-slate-50 pb-3">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                Срок
              </p>
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg dark:bg-th-base dark:border-th-high">
                <Calendar
                  size={13}
                  className="text-th-accent-500 flex-shrink-0"
                />
                <input
                  type="text"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="flex-1 bg-transparent text-sm font-medium text-slate-700 outline-none dark:text-slate-200"
                />
              </div>
            </div>
            <div className="border-b border-slate-50 pb-3">
              <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                Статус
              </p>
              <div className="relative">
                <button
                  onClick={() =>
                    setShowStatusDropdown(!showStatusDropdown)
                  }
                  className={cn(
                    "w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg transition-colors text-sm font-medium border",
                    visaStatus === "на рассмотрении"
                      ? "bg-th-accent-50 border-th-accent-200 text-th-accent-700 dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50"
                      : visaStatus === "согласовано"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/35 dark:text-emerald-400 dark:border-emerald-800/50"
                        : "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/35 dark:text-amber-400 dark:border-amber-800/50",
                  )}
                >
                  <span>{visaStatus}</span>
                  <ChevronDown
                    size={13}
                    className={cn(
                      "transition-transform",
                      showStatusDropdown && "rotate-180",
                    )}
                  />
                </button>
                <AnimatePresence>
                  {showStatusDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden py-1 dark:bg-th-raised dark:border-th-high"
                    >
                      {VISA_STATUSES.map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            setVisaStatus(s);
                            setShowStatusDropdown(false);
                          }}
                          className="w-full px-3 py-1.5 hover:bg-slate-50 transition-colors text-left border-b border-slate-50 last:border-b-0 text-sm font-medium text-slate-700 dark:hover:bg-th-high dark:text-slate-200"
                        >
                          {s}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <DrawerEcpSection
              ecpApplied={ecpApplied}
              ecpLoading={ecpLoading}
              onEcpLoading={setEcpLoading}
              onEcpApplied={setEcpApplied}
              onShowAppendix={() => setShowDSStampAppendix(true)}
            />
          </div>
        </CollapsibleBlock>
  );
};
