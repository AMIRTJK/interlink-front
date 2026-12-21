import * as React from "react";
import { AnimatePresence } from "framer-motion";
import { X, Search } from "lucide-react";
import type { Colleague } from "../../../model/types";
import { AssigneeOptionsList } from "./AssigneeOptionsList";
import { SelectedAssignees } from "./SelectedAssignees";
import { Tooltip } from "@shared/ui";

interface IProps {
  formAssignees: string[];
  onToggleAssignee: (id: string) => void;
  assigneeQuery: string;
  onAssigneeQueryChange: (val: string) => void;
  assigneeOpen: boolean;
  onAssigneeOpenChange: (open: boolean) => void;
  colleagues: Colleague[];
}

export function PersonalAssigneesField({
  formAssignees,
  onToggleAssignee,
  assigneeQuery,
  onAssigneeQueryChange,
  assigneeOpen,
  onAssigneeOpenChange,
  colleagues,
}: IProps) {
  const assigneeDropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!assigneeOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        assigneeDropdownRef.current?.contains(target) ||
        target?.closest("[data-avatar-preview-portal]")
      ) {
        return;
      }
      onAssigneeOpenChange(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [assigneeOpen, onAssigneeOpenChange]);

  const filteredColleagues = React.useMemo(() => {
    const q = assigneeQuery.trim().toLowerCase();
    const result: Colleague[] = [];
    for (let i = 0; i < colleagues.length; i++) {
      const c = colleagues[i];
      if (!q || c.name.toLowerCase().includes(q) || (c.role && c.role.toLowerCase().includes(q))) {
        result.push(c);
        if (result.length >= 30) break;
      }
    }
    return result;
  }, [colleagues, assigneeQuery]);
  return (
        <div ref={assigneeDropdownRef} className="space-y-2 relative">
          <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block">
            ИСПОЛНИТЕЛИ
          </label>

          <div className="relative">
            <input
              type="text"
              value={assigneeQuery}
              onChange={(e) => {
                onAssigneeQueryChange(e.target.value);
                onAssigneeOpenChange(true);
              }}
              onFocus={() => onAssigneeOpenChange(true)}
              onClick={() => onAssigneeOpenChange(true)}
              className="w-full pl-5 pr-10 py-3.5 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl outline-none text-xs font-semibold text-[#1e2548] dark:text-slate-100 placeholder:text-[#9aa2c8] shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]"
              placeholder="Поиск коллеги..."
            />
            {assigneeQuery ? (
              <Tooltip title="Очистить">
                <button
                  type="button"
                  onClick={() => onAssigneeQueryChange("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa2c8] hover:text-rose-500 transition-colors cursor-pointer p-0.5"
                  aria-label="Очистить"
                >
                  <X size={14} />
                </button>
              </Tooltip>
            ) : (
              <Search size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa2c8] pointer-events-none" />
            )}

            <AnimatePresence>
            {assigneeOpen && (
              <AssigneeOptionsList
                filteredColleagues={filteredColleagues}
                formAssignees={formAssignees}
                onToggleAssignee={onToggleAssignee}
              />
            )}
            </AnimatePresence>
          </div>


      <SelectedAssignees
        formAssignees={formAssignees}
        colleagues={colleagues}
        onToggleAssignee={onToggleAssignee}
      />
    </div>
  );
}
