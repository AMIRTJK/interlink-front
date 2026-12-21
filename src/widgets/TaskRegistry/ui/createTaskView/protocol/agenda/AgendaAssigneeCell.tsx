import { Select } from "antd";
import { Tooltip } from "@shared/ui";
import type { BatchRow, Colleague } from "../../../../model/types";
import { Avatar } from "../../../Avatar";
import type { TAgendaColleagueOption } from "./useAgendaColleagueOptions";

interface IProps {
  row: BatchRow;
  colleagues: Colleague[];
  colleagueOptions: TAgendaColleagueOption[];
  assignedCol: Colleague | undefined;
  assigneeList: Colleague[];
  isView: boolean;
  onUpdateBatchRow: (id: number, field: keyof BatchRow, value: any) => void;
}

export function AgendaAssigneeCell({
  row,
  colleagues,
  colleagueOptions,
  assignedCol,
  assigneeList,
  isView,
  onUpdateBatchRow,
}: IProps) {
  return (
    <div className="w-44 shrink-0 pt-0.5">
      {isView ? (
        <div className="flex flex-wrap gap-1 items-center">
          {assigneeList.length > 0 ? (
            assigneeList.map((c) => (
              <Tooltip key={c.id} title={`${c.name} — ${c.role || "Сотрудник"}`}>
                <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-th-raised border border-slate-200 dark:border-white/10 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-100 shadow-2xs">
                  <Avatar colleague={c} className="w-4 h-4 text-[7px]" allowPreview={false} />
                  <span className="truncate max-w-[85px]">{c.name.split(" ")[0]}</span>
                </span>
              </Tooltip>
            ))
          ) : (
            <span className="text-xs text-slate-400 italic">Не назначен</span>
          )}
        </div>
      ) : (
        <Tooltip
          title={
            (row.assigneeIds && row.assigneeIds.length > 0)
              ? row.assigneeIds
                  .map((id) => {
                    const col = colleagues.find((c) => c.id === id);
                    return col ? `${col.name}${col.role ? ` (${col.role})` : ""}` : "";
                  })
                  .filter(Boolean)
                  .join(", ")
              : assignedCol
              ? `${assignedCol.name} — ${assignedCol.role || "Сотрудник"}`
              : undefined
          }
        >
          <Select
            mode="multiple"
            value={
              row.assigneeIds && row.assigneeIds.length > 0
                ? row.assigneeIds
                : row.assigneeId
                ? [row.assigneeId]
                : []
            }
            placeholder="Исполнители"
            onChange={(vals: string[]) => {
              onUpdateBatchRow(row.id, "assigneeIds", vals);
              onUpdateBatchRow(row.id, "assigneeId", vals[0] || "");
            }}
            showSearch
            maxTagCount={1}
            maxTagPlaceholder={(omitted) => `+${omitted.length}`}
            popupMatchSelectWidth={false}
            styles={{ popup: { root: { minWidth: 280 } } }}
            optionLabelProp="shortLabel"
            filterOption={(input, option) =>
              Boolean((option as any)?.searchStr?.includes(input.toLowerCase()))
            }
            options={colleagueOptions}
            size="small"
            className="w-full text-xs font-bold [&_.ant-select-selector]:bg-white! dark:[&_.ant-select-selector]:bg-th-raised! [&_.ant-select-selector]:border-th-accent-600/20! dark:[&_.ant-select-selector]:border-white/10! [&_.ant-select-selection-item]:text-[#1e2548]! dark:[&_.ant-select-selection-item]:text-slate-100! [&_.ant-select-selector]:rounded-2xl!"
          />
        </Tooltip>
      )}
    </div>
  );
}
