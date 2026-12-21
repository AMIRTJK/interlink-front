import { Trash2, ChevronDown, ChevronRight } from "lucide-react";
import { Select, Input } from "antd";
import { Tooltip } from "@shared/ui";
import type { BatchRow, Colleague, SubRow } from "../../../../model/types";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../../../../model/constants";
import { AgendaAssigneeCell } from "./AgendaAssigneeCell";
import { AgendaSubRows } from "./AgendaSubRows";
import type { TAgendaColleagueOption } from "./useAgendaColleagueOptions";

interface IProps {
  row: BatchRow;
  idx: number;
  isOpen: boolean;
  subs: SubRow[];
  colleagues: Colleague[];
  colleagueOptions: TAgendaColleagueOption[];
  isView: boolean;
  onRemoveBatchRow: (id: number) => void;
  onUpdateBatchRow: (id: number, field: keyof BatchRow, value: any) => void;
  onToggleRowExpand: (id: number) => void;
  onAddSubRow: (rowId: number) => void;
  onUpdateSubRow: (rowId: number, subId: number, title: string) => void;
  onRemoveSubRow: (rowId: number, subId: number) => void;
}

export function AgendaRow({
  row,
  idx,
  isOpen,
  subs,
  colleagues,
  colleagueOptions,
  isView,
  onRemoveBatchRow,
  onUpdateBatchRow,
  onToggleRowExpand,
  onAddSubRow,
  onUpdateSubRow,
  onRemoveSubRow,
}: IProps) {
  const assignedCol = colleagues.find((c) => c.id === row.assigneeId);
  const priorityOpt = PRIORITY_OPTIONS.find((p) => p.value === row.priority);
  const statusOpt = STATUS_OPTIONS.find((s) => s.value === row.status);

  const assigneeList = (row.assigneeIds && row.assigneeIds.length > 0)
    ? row.assigneeIds.map((id) => colleagues.find((c) => c.id === id)).filter(Boolean) as Colleague[]
    : assignedCol
    ? [assignedCol]
    : [];

  return (
    <div className="space-y-2">
      <div className="min-w-[700px] bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl px-4 py-3.5 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)] flex items-start gap-3 text-xs font-semibold text-[#1e2548]">
        {/* Expand Toggle */}
        <button
          type="button"
          onClick={() => onToggleRowExpand(row.id)}
          aria-label={isOpen ? "Свернуть подпункты" : "Развернуть подпункты"}
          aria-expanded={isOpen}
          className="w-4 shrink-0 flex items-center justify-center text-[#9aa2c8] hover:text-th-accent-600 transition-colors cursor-pointer pt-1"
        >
          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>

        {/* Index */}
        <div className="w-6 shrink-0 font-bold text-[#636e9c] pt-1">
          {idx + 1}
        </div>

        {/* Title Input / Textarea */}
        <div className="flex-1 min-w-0">
          {isView ? (
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed py-1">
              {row.title || <span className="text-slate-400 font-normal italic">Без названия</span>}
            </div>
          ) : (
            <div className="bg-white/90 dark:bg-th-raised/90 border border-slate-200/80 dark:border-white/10 rounded-xl p-2.5 shadow-2xs focus-within:border-th-accent-600 focus-within:ring-2 focus-within:ring-th-accent-600/15 transition-all">
              <Input.TextArea
                variant="borderless"
                autoSize={{ minRows: 1, maxRows: 6 }}
                value={row.title}
                onChange={(e) =>
                  onUpdateBatchRow(row.id, "title", e.target.value)
                }
                className="w-full bg-transparent border-none! shadow-none! resize-none! text-xs font-semibold text-[#1e2548] dark:text-slate-100 placeholder:text-[#9aa2c8] p-0! leading-relaxed"
                placeholder="Что нужно сделать?"
              />
            </div>
          )}
        </div>

        {/* Priority Badge Select */}
        <div className="w-36 shrink-0 pt-0.5">
          {isView ? (
            <div className="px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-400 font-extrabold text-xs text-center">
              {priorityOpt?.label || row.priority}
            </div>
          ) : (
            <Select
              value={row.priority}
              onChange={(val) =>
                onUpdateBatchRow(row.id, "priority", val)
              }
              options={PRIORITY_OPTIONS.map((o) => ({
                value: o.value,
                label: o.label,
              }))}
              size="small"
              className="w-full text-xs font-bold [&_.ant-select-selector]:bg-amber-50! dark:[&_.ant-select-selector]:bg-amber-950/40! [&_.ant-select-selector]:border-amber-200! dark:[&_.ant-select-selector]:border-amber-800/60! [&_.ant-select-selection-item]:text-amber-700! dark:[&_.ant-select-selection-item]:text-amber-400! [&_.ant-select-selector]:rounded-full!"
            />
          )}
        </div>

        {/* Status Badge Select */}
        <div className="w-32 shrink-0 pt-0.5">
          {isView ? (
            <div className="px-3 py-1.5 rounded-full bg-th-accent-50 dark:bg-th-accent-950/40 border border-th-accent-200 dark:border-th-accent-800/60 text-th-accent-600 dark:text-th-accent-400 font-extrabold text-xs text-center">
              {statusOpt?.label || row.status}
            </div>
          ) : (
            <Select
              value={row.status}
              onChange={(val) =>
                onUpdateBatchRow(row.id, "status", val)
              }
              options={STATUS_OPTIONS.map((o) => ({
                value: o.value,
                label: o.label,
              }))}
              size="small"
              className="w-full text-xs font-bold [&_.ant-select-selector]:bg-th-accent-50! dark:[&_.ant-select-selector]:bg-th-accent-950/40! [&_.ant-select-selector]:border-th-accent-200! dark:[&_.ant-select-selector]:border-th-accent-800/60! [&_.ant-select-selection-item]:text-th-accent-600! dark:[&_.ant-select-selection-item]:text-th-accent-400! [&_.ant-select-selector]:rounded-full!"
            />
          )}
        </div>

        {/* Assignee Badge Select */}
        <AgendaAssigneeCell
          row={row}
          colleagues={colleagues}
          colleagueOptions={colleagueOptions}
          assignedCol={assignedCol}
          assigneeList={assigneeList}
          isView={isView}
          onUpdateBatchRow={onUpdateBatchRow}
        />

        {/* Action Icons */}
        {!isView && (
          <div className="w-16 shrink-0 flex items-center justify-center gap-2 text-[#9aa2c8] pt-1">
            <Tooltip title="Удалить строку">
              <button
                type="button"
                onClick={() => onRemoveBatchRow(row.id)}
                className="hover:text-rose-600 transition-colors cursor-pointer text-rose-400"
                aria-label="Удалить строку"
              >
                <Trash2 size={14} />
              </button>
            </Tooltip>
          </div>
        )}
      </div>

      {/* Sub-rows */}
      <AgendaSubRows
        rowId={row.id}
        isOpen={isOpen}
        subs={subs}
        isView={isView}
        onAddSubRow={onAddSubRow}
        onUpdateSubRow={onUpdateSubRow}
        onRemoveSubRow={onRemoveSubRow}
      />
    </div>
  );
}
