import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import type { Colleague } from "../../../model/types";
import { Avatar } from "../../Avatar";

interface IProps {
  filteredColleagues: Colleague[];
  formAssignees: string[];
  onToggleAssignee: (id: string) => void;
}

export function AssigneeOptionsList({
  filteredColleagues,
  formAssignees,
  onToggleAssignee,
}: IProps) {
  return (
  <motion.div
    initial={{ opacity: 0, y: -6 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    className="absolute z-50 left-0 right-0 top-full mt-1.5 bg-white/95 dark:bg-th-raised/95 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-48 overflow-y-auto"
  >
    {filteredColleagues.length > 0 ? (
      filteredColleagues.map((col) => {
        const isSelected = formAssignees.includes(col.id);
        return (
          <div
            key={col.id}
            className={cn(
              "w-full flex items-center justify-between gap-3 px-3.5 py-2 transition-colors text-left cursor-pointer select-none",
              isSelected
                ? "bg-th-accent-50/80 dark:bg-th-accent-950/40 hover:bg-th-accent-100/70 dark:hover:bg-th-accent-900/50"
                : "hover:bg-th-accent-50/70 dark:hover:bg-th-high/60",
            )}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                onMouseDown={(e) => {
                  e.stopPropagation();
                }}
              >
                <Avatar colleague={col} className="w-7 h-7 text-[10px]" />
              </div>
              <Tooltip
                title={
                  <div className="p-0.5 max-w-xs">
                    <p className="font-bold text-xs text-white">{col.name}</p>
                    {col.role && (
                      <p className="text-[10px] text-slate-300 mt-0.5 font-normal">
                        {col.role}
                      </p>
                    )}
                  </div>
                }
                placement="right"
              >
                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onToggleAssignee(col.id);
                  }}
                >
                  <p
                    className={cn(
                      "text-xs font-bold truncate",
                      isSelected
                        ? "text-th-accent-700 dark:text-th-accent-300"
                        : "text-slate-800 dark:text-slate-100",
                    )}
                  >
                    {col.name}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {col.role}
                  </p>
                </div>
              </Tooltip>
            </div>

            {/* Checkbox indicator */}
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                onToggleAssignee(col.id);
              }}
              className={cn(
                "w-4.5 h-4.5 rounded-md flex items-center justify-center transition-all shrink-0 border cursor-pointer",
                isSelected
                  ? "bg-th-accent-600 border-th-accent-600 text-white shadow-2xs"
                  : "border-slate-300 dark:border-white/20 bg-white/80 dark:bg-th-raised hover:border-th-accent-600/50",
              )}
            >
              {isSelected && <Check size={11} strokeWidth={3} />}
            </div>
          </div>
        );
      })
    ) : (
      <div className="py-5 px-4 text-center">
        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
          Не найдено
        </p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
          По вашему запросу сотрудники не найдены
        </p>
      </div>
    )}
  </motion.div>
  );
}
