import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Plus, X, Check } from "lucide-react";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import { MountOnOpen } from "@entities/correspondence";
import type { IncomingLetterOption } from "../types";
import { IncomingLetterSelectModal } from "./lazyModals";
import { useAutoPositionDrawer } from "../lib/useAutoPositionDrawer";
import { PANEL_TAB_TOP, PANEL_DRAWER_TOP_IN_TOOLBAR } from "../lib/constants";

interface IProps {
  isOpen: boolean;
  hideTab?: boolean;
  openLeft?: boolean;
  onOpen: () => void;
  onClose: () => void;
  attachedLetters: IncomingLetterOption[];
  onAddLetter: (letter: IncomingLetterOption) => void;
  onRemoveLetter: (id: string | number) => void;
  onSaveLetters: () => void;
  docId?: string | number;
}

export const IncomingLettersPanel = ({
  isOpen,
  hideTab,
  openLeft = true,
  onOpen,
  onClose,
  attachedLetters,
  onAddLetter,
  onRemoveLetter,
  onSaveLetters,
  docId,
}: IProps) => {
  const [showSelectModal, setShowSelectModal] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  useAutoPositionDrawer({ isOpen, drawerRef });

  return (
    <>
      {!hideTab && (
        <div className="absolute z-20 left-0 -translate-x-full top-[10px]">
          <motion.button
            onClick={isOpen ? onClose : onOpen}
            className={cn(
              "border border-slate-200 border-r-0 rounded-l-xl shadow-md px-2 py-3 h-[160px] cursor-pointer flex flex-col items-center gap-1.5 select-none transition-all duration-200 dark:border-th-high",
              isOpen
                ? "bg-slate-50 dark:bg-th-base"
                : "bg-white hover:bg-slate-50 dark:bg-th-raised dark:hover:bg-th-high",
            )}
            aria-label="Входящие письма"
          >
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-th-accent-500" />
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
              Входящие письма
            </span>
          </motion.button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <div
            ref={drawerRef}
            className="absolute z-[500]"
            style={{
              top: hideTab ? PANEL_DRAWER_TOP_IN_TOOLBAR : PANEL_TAB_TOP.first,
              ...(openLeft
                ? { right: "calc(100% + 12px)" }
                : { left: "calc(100% + 12px)" }),
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="ui-glass-overlay w-[320px] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col dark:bg-th-raised dark:border-th-high"
              style={{
                maxHeight: "var(--icc-panel-max-h, 70vh)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between flex-shrink-0 dark:border-th-high">
              <div className="flex items-center">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                  Входящие письма
                </span>
                <span className="bg-slate-100 text-slate-600 text-xs rounded-full px-2 py-0.5 ml-2 font-medium dark:bg-th-high dark:text-slate-300">
                  {attachedLetters.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="hover:bg-slate-100 rounded-lg p-1 transition-colors text-slate-400 hover:text-slate-700 cursor-pointer dark:hover:bg-th-high dark:hover:text-slate-200"
                aria-label="Закрыть панель входящих писем"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-4 py-2.5 border-b border-slate-100 flex justify-between items-center gap-2 flex-shrink-0 dark:border-th-high">
              <span className="text-xs text-slate-500 font-medium truncate min-w-0 flex-1 dark:text-slate-400">
                Прикрепленные письма
              </span>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <If is={attachedLetters.length > 0}>
                  <button
                    type="button"
                    onClick={onSaveLetters}
                    className="flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer whitespace-nowrap dark:bg-emerald-900/35 dark:text-emerald-400 dark:border-emerald-800/50"
                  >
                    <Check size={12} />
                    <span>Сохранить</span>
                  </button>
                </If>
                <If is={!!docId}>
                  <button
                    type="button"
                    onClick={() => setShowSelectModal(true)}
                    className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-th-accent-600 bg-th-accent-50 border border-th-accent-100 rounded-lg hover:bg-th-accent-100 transition-colors cursor-pointer whitespace-nowrap dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50"
                  >
                    <Plus size={12} />
                    <span>Добавить</span>
                  </button>
                </If>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 min-h-0">
              <If is={attachedLetters.length === 0}>
                <div className="py-8 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-1.5 text-slate-400 text-xs dark:border-th-high">
                  <Mail size={15} />
                  <span>Нет прикрепленных писем</span>
                </div>
              </If>
              <If is={attachedLetters.length > 0}>
                {attachedLetters.map((letter, idx) => (
                  <div
                    key={letter.id}
                    className="rounded-xl border border-slate-100 bg-slate-50/40 p-3 dark:border-th-high dark:bg-th-base/40"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-xs font-bold text-slate-300 w-4 flex-shrink-0">
                        {idx + 1}
                      </span>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 bg-th-accent-100 text-th-accent-700 dark:bg-th-accent-900/35 dark:text-th-accent-400">
                        <Mail size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate dark:text-slate-100">
                          {letter.subject}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate dark:text-slate-400">
                          {letter.sender}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate">
                          №{letter.regNumber} • {letter.date}
                        </p>
                      </div>
                      <button
                        aria-label="Убрать письмо"
                        type="button"
                        onClick={() => onRemoveLetter(letter.id)}
                        className="text-slate-300 hover:text-rose-400 transition-colors flex-shrink-0 cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </If>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>

      <MountOnOpen open={showSelectModal}>
        <IncomingLetterSelectModal
          open={showSelectModal}
          onClose={() => setShowSelectModal(false)}
          attachedLetters={attachedLetters}
          onAddLetter={onAddLetter}
          docId={docId}
        />
      </MountOnOpen>
    </>
  );
};
