import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, CheckCircle2, Search } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import type { Colleague, IBatchGlobal } from "../../../../model/types";
import { Avatar } from "../../../Avatar";

interface IProps {
  colleagues: Colleague[];
  batchGlobal: IBatchGlobal;
  onBatchGlobalChange: (val: IBatchGlobal) => void;
  chairmanSelectOpen: boolean;
  onChairmanSelectOpenChange: (open: boolean) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  isView: boolean;
}

export function ProtocolChairmanField({
  colleagues,
  batchGlobal,
  onBatchGlobalChange,
  chairmanSelectOpen,
  onChairmanSelectOpenChange,
  containerRef,
  isView,
}: IProps) {
  const [chairmanSearch, setChairmanSearch] = React.useState("");

  const effectiveChairmanIds =
    batchGlobal.chairmanIds && batchGlobal.chairmanIds.length > 0
      ? batchGlobal.chairmanIds
      : batchGlobal.chairmanId
      ? [batchGlobal.chairmanId]
      : [];

  const selectedChairmanColleagues = (effectiveChairmanIds || [])
    .map((id: string) => colleagues.find((c) => c.id === id))
    .filter(Boolean) as Colleague[];

  const firstChairman = selectedChairmanColleagues[0] || null;

  const filteredChairmanOptions = colleagues.filter(
    (c) =>
      c.name.toLowerCase().includes(chairmanSearch.toLowerCase()) ||
      (c.role && c.role.toLowerCase().includes(chairmanSearch.toLowerCase())),
  );

  const handleToggleChairman = (colId: string) => {
    const isSelected = effectiveChairmanIds.includes(colId);
    const nextIds = isSelected
      ? effectiveChairmanIds.filter((id: string) => id !== colId)
      : [...effectiveChairmanIds, colId];
    onBatchGlobalChange({
      ...batchGlobal,
      chairmanId: nextIds[0] || "",
      chairmanIds: nextIds,
    });
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5">
      <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block h-3.5">
        ПРЕДСЕДАТЕЛЬ {selectedChairmanColleagues.length > 0 && `(${selectedChairmanColleagues.length})`} {!isView && <span className="text-red-500">*</span>}
      </label>
      {isView ? (
        <div className="min-h-12 flex flex-wrap items-center gap-2 px-4 py-2 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]">
          {selectedChairmanColleagues.length > 0 ? (
            selectedChairmanColleagues.map((c) => (
              <span key={c.id} className="inline-flex items-center gap-2 py-0.5">
                <Avatar colleague={c} className="w-6 h-6 text-[9px]" allowPreview={false} />
                <span className="text-xs font-bold text-[#1e2548] dark:text-slate-100">{c.name}</span>
                {c.role && <span className="text-[10px] text-slate-400 font-normal">({c.role})</span>}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-400 italic">Не указан</span>
          )}
        </div>
      ) : (
        <div className="relative">
          <Tooltip
            title={
              !chairmanSelectOpen && selectedChairmanColleagues.length > 0 ? (
                <div className="flex flex-col gap-1 py-0.5 max-w-xs">
                  {selectedChairmanColleagues.map((c) => (
                    <div key={c.id} className="text-xs">
                      <span className="font-bold text-white">{c.name}</span>
                      {c.role && (
                        <span className="text-emerald-300 font-medium text-[11px] block">
                          {c.role}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : undefined
            }
          >
            <button
              type="button"
              onClick={() => onChairmanSelectOpenChange(!chairmanSelectOpen)}
              className="w-full h-12 flex items-center justify-between gap-2 px-4 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)] outline-none text-left cursor-pointer"
            >
              {firstChairman ? (
                <span className="inline-flex items-center gap-2.5 min-w-0 flex-1">
                  <Avatar colleague={firstChairman} className="w-6 h-6 text-[9px]" allowPreview={false} />
                  <span className="text-xs font-bold text-[#1e2548] dark:text-slate-100 truncate">
                    {firstChairman.name}
                  </span>
                  {selectedChairmanColleagues.length > 1 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-black text-[10px]">
                      +{selectedChairmanColleagues.length - 1}
                    </span>
                  )}
                </span>
              ) : (
                <span className="text-xs font-medium text-[#9aa2c8]">
                  Выберите председателя...
                </span>
              )}
              <ChevronDown
                size={15}
                className={cn(
                  "text-[#9aa2c8] shrink-0 transition-transform duration-200",
                  chairmanSelectOpen && "rotate-180",
                )}
              />
            </button>
          </Tooltip>

          <AnimatePresence>
            {chairmanSelectOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.12 }}
                className="absolute z-50 left-0 right-0 top-full mt-1.5 ui-glass-overlay bg-white dark:bg-th-raised border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-64 flex flex-col"
              >
                <div className="p-2 border-b border-slate-100 dark:border-white/5 bg-slate-50/70 dark:bg-th-raised/70">
                  <div className="relative">
                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      autoFocus
                      placeholder="Поиск председателя..."
                      value={chairmanSearch}
                      onChange={(e) => setChairmanSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-th-high border border-slate-200/80 dark:border-white/10 rounded-xl text-xs outline-none focus:ring-2 focus:ring-th-accent-500/20 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div className="overflow-y-auto flex-1 divide-y divide-slate-100/60 dark:divide-white/5">
                  {filteredChairmanOptions.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">Сотрудник не найден</div>
                  ) : (
                    filteredChairmanOptions.map((col) => {
                      const isSelected = effectiveChairmanIds.includes(col.id);
                      return (
                        <Tooltip
                          key={col.id}
                          title={
                            <div className="flex flex-col gap-0.5 py-0.5 text-left max-w-xs">
                              <span className="font-bold text-white text-xs leading-tight">
                                {col.name}
                              </span>
                              {col.role && (
                                <span className="text-emerald-300 font-medium text-[11px] leading-tight">
                                  {col.role}
                                </span>
                              )}
                            </div>
                          }
                          placement="topLeft"
                          mouseEnterDelay={0.1}
                        >
                          <button
                            type="button"
                            onClick={() => handleToggleChairman(col.id)}
                            className={cn(
                              "w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-th-high/60 transition-colors text-left cursor-pointer",
                              isSelected && "bg-emerald-50/70 dark:bg-emerald-950/20",
                            )}
                          >
                            <Avatar colleague={col} className="w-7 h-7 text-[10px]" allowPreview={false} />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                                {col.name}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {col.role || "Сотрудник"}
                              </p>
                            </div>
                            {isSelected && (
                              <CheckCircle2
                                size={16}
                                className="text-emerald-500 shrink-0"
                              />
                            )}
                          </button>
                        </Tooltip>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
