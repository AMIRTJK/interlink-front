import { Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "antd";
import { Tooltip } from "@shared/ui";
import type { SubRow } from "../../../../model/types";

interface IProps {
  rowId: number;
  isOpen: boolean;
  subs: SubRow[];
  isView: boolean;
  onAddSubRow: (rowId: number) => void;
  onUpdateSubRow: (rowId: number, subId: number, title: string) => void;
  onRemoveSubRow: (rowId: number, subId: number) => void;
}

export function AgendaSubRows({
  rowId,
  isOpen,
  subs,
  isView,
  onAddSubRow,
  onUpdateSubRow,
  onRemoveSubRow,
}: IProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="pl-9 space-y-2"
        >
          {subs.map((sub) => (
            <div
              key={sub.id}
              className="flex items-start gap-2 p-2 bg-white/90 dark:bg-th-raised/90 border border-slate-200/70 dark:border-white/10 rounded-xl text-xs max-w-3xl shadow-2xs"
            >
              <span className="text-emerald-500 font-bold text-xs pt-0.5">•</span>
              {isView ? (
                <div className="flex-1 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed py-0.5">
                  {sub.title || <span className="text-slate-400 font-normal italic">Пустой подпункт</span>}
                </div>
              ) : (
                <>
                  <Input.TextArea
                    variant="borderless"
                    autoSize={{ minRows: 1, maxRows: 4 }}
                    value={sub.title}
                    onChange={(e) =>
                      onUpdateSubRow(rowId, sub.id, e.target.value)
                    }
                    className="flex-1 bg-transparent border-none! shadow-none! resize-none! text-xs font-semibold text-[#1e2548] dark:text-slate-100 placeholder:text-[#9aa2c8] p-0! leading-relaxed"
                    placeholder="Подпункт..."
                  />
                  <Tooltip title="Удалить подпункт">
                    <button
                      type="button"
                      onClick={() => onRemoveSubRow(rowId, sub.id)}
                      className="text-slate-400 hover:text-rose-600 transition-colors pt-0.5 p-1 rounded-md"
                      aria-label="Удалить подпункт"
                    >
                      <X size={13} />
                    </button>
                  </Tooltip>
                </>
              )}
            </div>
          ))}
          {!isView && (
            <button
              type="button"
              onClick={() => onAddSubRow(rowId)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10b981] hover:text-[#059669] transition-colors"
            >
              <Plus size={13} />
              <span>Добавить подпункт</span>
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
