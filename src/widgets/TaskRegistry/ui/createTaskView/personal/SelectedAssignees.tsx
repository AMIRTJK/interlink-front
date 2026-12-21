import { X } from "lucide-react";
import { Tooltip } from "@shared/ui";
import type { Colleague } from "../../../model/types";
import { Avatar } from "../../Avatar";

interface IProps {
  formAssignees: string[];
  colleagues: Colleague[];
  onToggleAssignee: (id: string) => void;
}

export function SelectedAssignees({
  formAssignees,
  colleagues,
  onToggleAssignee,
}: IProps) {
  return (
      <div className="min-h-[28px] flex items-center">
        {formAssignees.length > 0 ? (() => {
          const MAX_VISIBLE_ASSIGNEES = 2;
          const visibleAssignees = formAssignees.slice(0, MAX_VISIBLE_ASSIGNEES);
          const hiddenAssignees = formAssignees.slice(MAX_VISIBLE_ASSIGNEES);

          return (
            <div className="flex items-center gap-1.5 flex-nowrap overflow-hidden">
              {visibleAssignees.map((id) => {
                const col = colleagues.find((c) => c.id === id);
                if (!col) return null;
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 bg-white dark:bg-th-raised border border-th-accent-600/20 dark:border-white/10 rounded-full shadow-2xs text-xs font-bold text-[#1e2548] dark:text-slate-100 shrink-0"
                  >
                    <Avatar colleague={col} className="w-5 h-5 text-[8px]" />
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
                      placement="top"
                    >
                      <span className="truncate max-w-[85px] cursor-default">
                        {col.name.split(" ")[0]}
                      </span>
                    </Tooltip>
                    <Tooltip title="Удалить">
                      <button
                        type="button"
                        onClick={() => onToggleAssignee(id)}
                        className="text-[#9aa2c8] hover:text-rose-500 transition-colors cursor-pointer"
                        aria-label="Удалить"
                      >
                        <X size={12} />
                      </button>
                    </Tooltip>
                  </span>
                );
              })}
              {hiddenAssignees.length > 0 && (
                <Tooltip
                  title={
                    <div className="flex flex-col gap-1.5 p-1.5 max-w-xs max-h-48 overflow-y-auto">
                      {hiddenAssignees.map((id) => {
                        const col = colleagues.find((c) => c.id === id);
                        if (!col) return null;
                        return (
                          <div
                            key={id}
                            className="flex items-center justify-between gap-3 text-xs p-1 rounded-lg hover:bg-white/10 transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Avatar colleague={col} className="w-5 h-5 text-[8px]" />
                              <span className="truncate font-medium text-white">{col.name}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onToggleAssignee(id)}
                              className="text-slate-400 hover:text-rose-400 cursor-pointer ml-2 transition-colors"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  }
                >
                  <span className="px-2.5 py-1 text-xs font-black rounded-full bg-purple-100 hover:bg-purple-200 text-purple-700 dark:bg-purple-950/80 dark:hover:bg-purple-900 dark:text-purple-300 border border-purple-300 dark:border-purple-700 cursor-pointer shrink-0 transition-colors shadow-2xs">
                    +{hiddenAssignees.length}
                  </span>
                </Tooltip>
              )}
            </div>
          );
        })() : null}
      </div>
  );
}
