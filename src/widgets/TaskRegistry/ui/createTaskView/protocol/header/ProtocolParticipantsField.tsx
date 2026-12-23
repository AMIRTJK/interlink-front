import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search } from "lucide-react";
import { Tooltip } from "@shared/ui";
import type { Colleague, IBatchGlobal } from "../../../../model/types";
import { Avatar } from "../../../Avatar";

interface IProps {
  colleagues: Colleague[];
  batchGlobal: IBatchGlobal;
  participantsQuery: string;
  onParticipantsQueryChange: (val: string) => void;
  participantsOpen: boolean;
  onParticipantsOpenChange: (open: boolean) => void;
  onToggleParticipant: (id: string) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  isView: boolean;
}

export function ProtocolParticipantsField({
  colleagues,
  batchGlobal,
  participantsQuery,
  onParticipantsQueryChange,
  participantsOpen,
  onParticipantsOpenChange,
  onToggleParticipant,
  containerRef,
  isView,
}: IProps) {
  const filteredParticipantOptions = colleagues.filter(
    (c) =>
      !batchGlobal.participants.includes(c.id) &&
      (c.name.toLowerCase().includes(participantsQuery.toLowerCase()) ||
        (c.role && c.role.toLowerCase().includes(participantsQuery.toLowerCase()))),
  );

  return (
    <div ref={containerRef} className="flex flex-col gap-1.5">
      <label className="text-[10px] font-black uppercase tracking-wider text-[#636e9c] dark:text-purple-300/60 block h-3.5">
        УЧАСТНИКИ ({batchGlobal.participants.length})
      </label>
      {isView ? (
        <div className="min-h-12 flex flex-wrap items-center gap-1.5 px-4 py-2 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]">
          {batchGlobal.participants.length > 0 ? (
            batchGlobal.participants.map((id) => {
              const col = colleagues.find((c) => c.id === id);
              if (!col) return null;
              return (
                <Tooltip key={id} title={`${col.name} — ${col.role || "Сотрудник"}`}>
                  <span className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 bg-white dark:bg-th-raised border border-slate-200/80 dark:border-white/10 rounded-full shadow-2xs text-xs font-bold text-[#1e2548] dark:text-slate-100">
                    <Avatar colleague={col} className="w-5 h-5 text-[8px]" allowPreview={false} />
                    <span className="truncate max-w-[140px]">{col.name}</span>
                  </span>
                </Tooltip>
              );
            })
          ) : (
            <span className="text-xs text-slate-400 italic">Нет участников</span>
          )}
        </div>
      ) : (
        <>
          <div className="relative">
            <input
              type="text"
              value={participantsQuery}
              onChange={(e) => {
                onParticipantsQueryChange(e.target.value);
                onParticipantsOpenChange(true);
              }}
              onFocus={() => onParticipantsOpenChange(true)}
              onClick={() => onParticipantsOpenChange(true)}
              className="w-full h-12 pl-4 pr-10 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl outline-none text-xs font-semibold text-[#1e2548] dark:text-slate-100 placeholder:text-[#9aa2c8] shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]"
              placeholder="Добавить участника..."
            />
            <Search
              size={14}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa2c8] pointer-events-none"
            />

            <AnimatePresence>
              {participantsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.12 }}
                  className="absolute z-50 left-0 right-0 top-full mt-1.5 ui-glass-overlay bg-white dark:bg-th-raised border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-64 flex flex-col"
                >
                  <div className="overflow-y-auto flex-1 divide-y divide-slate-100/60 dark:divide-white/5">
                    {filteredParticipantOptions.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">
                        {participantsQuery.trim()
                          ? "Сотрудник не найден"
                          : "Все доступные сотрудники уже добавлены"}
                      </div>
                    ) : (
                      filteredParticipantOptions.map((col) => (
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
                            onMouseDown={(e) => {
                              e.preventDefault();
                              onToggleParticipant(col.id);
                            }}
                            className="group w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-th-high/60 transition-colors text-left cursor-pointer"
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
                            <span className="text-[11px] font-extrabold text-th-accent-600 dark:text-th-accent-400 opacity-0 group-hover:opacity-100">
                              + Добавить
                            </span>
                          </button>
                        </Tooltip>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Selected participants badges placed below input */}
          {batchGlobal.participants.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {batchGlobal.participants.map((id) => {
                const col = colleagues.find((c) => c.id === id);
                if (!col) return null;
                return (
                  <Tooltip key={id} title={`${col.name} — ${col.role || "Сотрудник"}`}>
                    <span className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 bg-white dark:bg-th-raised border border-slate-200/80 dark:border-white/10 rounded-full shadow-2xs text-xs font-bold text-[#1e2548] dark:text-slate-100">
                      <Avatar colleague={col} className="w-5 h-5 text-[8px]" allowPreview={false} />
                      <span className="truncate max-w-[140px]">{col.name}</span>
                      <Tooltip title="Удалить">
                        <button
                          type="button"
                          onClick={() => onToggleParticipant(id)}
                          aria-label={`Удалить участника ${col.name}`}
                          className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer p-0.5 rounded-full"
                        >
                          <X size={12} />
                        </button>
                      </Tooltip>
                    </span>
                  </Tooltip>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
