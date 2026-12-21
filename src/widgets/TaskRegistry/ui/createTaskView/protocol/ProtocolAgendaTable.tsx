import { Plus } from "lucide-react";
import type { BatchRow, Colleague, SubRow } from "../../../model/types";
import { AgendaRow } from "./agenda/AgendaRow";
import { useAgendaColleagueOptions } from "./agenda/useAgendaColleagueOptions";

interface IProps {
  colleagues: Colleague[];
  batchRows: BatchRow[];
  onAddBatchRow: () => void;
  onRemoveBatchRow: (id: number) => void;
  onUpdateBatchRow: (id: number, field: keyof BatchRow, value: any) => void;
  subRowsMap: Record<number, SubRow[]>;
  expandedRows: number[];
  onToggleRowExpand: (id: number) => void;
  onAddSubRow: (rowId: number) => void;
  onUpdateSubRow: (rowId: number, subId: number, title: string) => void;
  onRemoveSubRow: (rowId: number, subId: number) => void;
  mode?: "create" | "edit" | "view";
}

export function ProtocolAgendaTable({
  colleagues,
  batchRows,
  onAddBatchRow,
  onRemoveBatchRow,
  onUpdateBatchRow,
  subRowsMap,
  expandedRows,
  onToggleRowExpand,
  onAddSubRow,
  onUpdateSubRow,
  onRemoveSubRow,
  mode = "create",
}: IProps) {
  const isView = mode === "view";

  const colleagueOptions = useAgendaColleagueOptions(colleagues);

  return (
    <div className="bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none ui-glass ui-glass--flat dark:bg-th-base/90 backdrop-blur-2xl border border-white/80 dark:border-white/10 rounded-[2.5rem] p-7 shadow-[0_20px_60px_-10px_rgb(var(--th-accent-rgb)/0.16)] dark:shadow-none space-y-5">
      {/* Title Header with Add Row Button */}
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-black text-[#1e2548] dark:text-slate-100 tracking-tight">
          ПОВЕСТКА ДНЯ И РЕШЕНИЯ
        </h2>
        {!isView && (
          <button
            type="button"
            onClick={onAddBatchRow}
            disabled={batchRows.length >= 20}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#e6f4ea] hover:bg-[#d2ebd7] dark:bg-emerald-950/40 border border-[#10b981]/30 text-[#10b981] dark:text-emerald-400 font-extrabold text-xs rounded-2xl transition-all cursor-pointer shadow-2xs disabled:opacity-50"
          >
            <Plus size={14} />
            <span>Добавить строку</span>
          </button>
        )}
      </div>

      {/* Table Section */}
      <div className="space-y-3 overflow-x-auto min-w-0">
        {/* Table Sub-Header Bar */}
        <div className="min-w-[700px] bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl px-4 py-2.5 flex items-center gap-3 text-[10px] font-black uppercase text-[#636e9c] dark:text-slate-400 tracking-wider shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.04)]">
          <div className="w-4 shrink-0" />
          <div className="w-6 shrink-0">№</div>
          <div className="flex-1 min-w-0">ПОСТАВЛЕННАЯ ЗАДАЧА / ВОПРОС</div>
          <div className="w-36 shrink-0 text-center">ПРИОРИТЕТ</div>
          <div className="w-32 shrink-0 text-center">СТАТУС</div>
          <div className="w-44 shrink-0 text-center">ИСПОЛНИТЕЛЬ</div>
          {!isView && <div className="w-16 shrink-0 text-center">ДЕЙСТВИЯ</div>}
        </div>

        {/* Rows */}
        {batchRows.map((row, idx) => (
          <AgendaRow
            key={row.id}
            row={row}
            idx={idx}
            isOpen={expandedRows.includes(row.id)}
            subs={subRowsMap[row.id] || []}
            colleagues={colleagues}
            colleagueOptions={colleagueOptions}
            isView={isView}
            onRemoveBatchRow={onRemoveBatchRow}
            onUpdateBatchRow={onUpdateBatchRow}
            onToggleRowExpand={onToggleRowExpand}
            onAddSubRow={onAddSubRow}
            onUpdateSubRow={onUpdateSubRow}
            onRemoveSubRow={onRemoveSubRow}
          />
        ))}
      </div>
    </div>
  );
}
