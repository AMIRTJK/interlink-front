import * as React from "react";
import { Tooltip } from "@shared/ui";
import type { Colleague } from "../../../../model/types";
import { Avatar } from "../../../Avatar";

export function useAgendaColleagueOptions(colleagues: Colleague[]) {
  return React.useMemo(() => {
    return colleagues.map((c) => ({
      value: c.id,
      label: (
        <Tooltip
          title={
            <div className="flex flex-col gap-0.5 py-0.5 text-left max-w-xs">
              <span className="font-bold text-white text-xs leading-tight">
                {c.name}
              </span>
              {c.role && (
                <span className="text-emerald-300 font-medium text-[11px] leading-tight">
                  {c.role}
                </span>
              )}
            </div>
          }
          placement="topLeft"
          mouseEnterDelay={0.1}
        >
          <div className="flex items-center gap-2 py-0.5 w-full">
            <Avatar colleague={c} className="w-5 h-5 text-[8px]" allowPreview={false} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                {c.name}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {c.role || "Сотрудник"}
              </p>
            </div>
          </div>
        </Tooltip>
      ),
      shortLabel: (
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Avatar colleague={c} className="w-4 h-4 text-[7px]" allowPreview={false} />
          <span className="truncate max-w-[95px]">{c.name.split(" ")[0]}</span>
        </span>
      ),
      searchStr: `${c.name} ${c.role || ""}`.toLowerCase(),
    }));
  }, [colleagues]);
}

export type TAgendaColleagueOption = ReturnType<typeof useAgendaColleagueOptions>[number];
