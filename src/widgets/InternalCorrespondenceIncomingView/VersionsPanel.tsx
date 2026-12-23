import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check } from "lucide-react";
import { cn } from "@shared/lib";

interface IVersionAuthor {
  full_name?: string;
  name?: string;
}

/** Версия после mapDocumentVersions либо прямо из ответа: имена полей разные. */
export interface IVersionsPanelItem {
  id: number | string;
  version?: number | string | null;
  versionNumber?: number | string;
  created_at?: string;
  date?: string;
  author?: IVersionAuthor | null;
  is_selected?: boolean;
}

export const VersionsPanel = ({
  isOpen,
  hideTab,
  onOpen,
  onClose,
  versions = [],
  activeVersionId,
  onSelectVersion,
}: {
  isOpen: boolean;
  hideTab?: boolean;
  onOpen: () => void;
  onClose: () => void;
  versions?: IVersionsPanelItem[];
  activeVersionId: number | string | null;
  onSelectVersion: (versionId: number | string) => void;
}) => {
  return (
    <>
      {!hideTab && (
        <div
          className="absolute z-20 left-0 -translate-x-full"
          style={{ top: 190 }}
        >
          <motion.button
            onClick={isOpen ? onClose : onOpen}
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className={cn(
              "border border-slate-200 border-r-0 rounded-l-xl shadow-md px-2 py-3 h-[160px] cursor-pointer flex flex-col items-center gap-1.5 select-none transition-all duration-200 dark:border-th-high",
              isOpen
                ? "bg-slate-50 dark:bg-th-base"
                : "bg-white hover:bg-slate-50 dark:bg-th-raised dark:hover:bg-th-high",
            )}
            aria-label="История версий"
          >
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-amber-500" />
            <span
              className="text-slate-600 dark:text-slate-300"
              style={{
                writingMode: "vertical-rl",
                textOrientation: "mixed",
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: "0.08em",
              }}
            >
              История версий
            </span>
          </motion.button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: 12, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="ui-glass-overlay absolute top-0 w-[320px] h-[520px] bg-white rounded-2xl border border-slate-200 shadow-2xl z-[500] flex flex-col dark:bg-th-raised dark:border-th-high"

            style={{
              right: "calc(100% + 12px)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0 dark:border-th-high">
              <div className="flex items-center">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                  Версии документа
                </span>
                <span className="bg-slate-100 text-slate-600 text-xs rounded-full px-2 py-0.5 ml-2 font-medium dark:bg-th-high dark:text-slate-300">
                  {versions.length}
                </span>
              </div>
              <button
                onClick={onClose}
                className="hover:bg-slate-100 rounded-lg p-1 transition-colors text-slate-400 hover:text-slate-700 dark:hover:bg-th-high dark:hover:text-slate-200"
                aria-label="Закрыть панель версий"
              >
                <X size={15} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 min-h-0">
              {versions.map((v, idx) => {
                const author: IVersionAuthor = v.author || {};
                const authorName =
                  author.full_name || author.name || "Неизвестный автор";
                const isActive =
                  String(v.id) === String(activeVersionId) ||
                  (activeVersionId === null && idx === versions.length - 1);

                const dateVal = v.created_at || v.date;
                let dateStr = "—";
                if (dateVal) {
                  const d = new Date(dateVal);
                  const pad = (n: number) => String(n).padStart(2, "0");
                  dateStr = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
                }

                return (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: idx * 0.05,
                      duration: 0.2,
                      ease: "easeOut",
                    }}
                    onClick={() => onSelectVersion(v.id)}
                    className={cn(
                      "rounded-xl p-3 flex flex-col gap-1.5 border transition-all cursor-pointer",
                      isActive
                        ? "bg-th-accent-50/50 border-th-accent-200 shadow-sm dark:bg-th-accent-900/35 dark:border-th-accent-800/50"
                        : "bg-slate-50 border-slate-100 hover:bg-slate-100/75 hover:border-slate-200 dark:bg-th-base dark:border-th-high dark:hover:bg-th-high/75 dark:hover:border-th-high",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "text-xs font-bold",
                          isActive ? "text-th-accent-700" : "text-slate-700 dark:text-slate-200",
                        )}
                      >
                        Версия {v.versionNumber || v.version || idx + 1}
                      </span>
                      {isActive && (
                        <span className="w-4 h-4 rounded-full bg-th-accent-100 flex items-center justify-center dark:bg-th-accent-900/35">
                          <Check size={9} className="text-th-accent-600" />
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-500 leading-snug dark:text-slate-400">
                      {authorName}
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                      <span>{dateStr}</span>
                      {v.is_selected && (
                        <span className="text-green-600 font-semibold uppercase tracking-wider text-[8px] bg-green-50 px-1.5 py-0.5 rounded border border-green-100 dark:bg-green-900/35 dark:text-green-400 dark:border-green-800/50">
                          Для подписи
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
