import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PenLine, UserPlus, User, X } from "lucide-react";
import { cn } from "@shared/lib";
import { If, Tooltip } from "@shared/ui";
import type { ICorrespondencePerson } from "@entities/correspondence";
import type { FinalSigner, RecipientOption } from "../types";
import { SignerCard } from "./SignerCard";
import { useAutoPositionDrawer } from "../lib/useAutoPositionDrawer";
import { PANEL_TAB_TOP, PANEL_DRAWER_TOP_IN_TOOLBAR } from "../lib/constants";

interface IProps {
  isOpen: boolean;
  hideTab?: boolean;
  openLeft?: boolean;
  onOpen: () => void;
  onClose: () => void;
  finalSigner: FinalSigner | null;
  onAssignSigner: (user: RecipientOption) => void;
  assignSelfAsSigner: () => void;
  inviteSigner: (vars: { docId: string | number; users: number[] }) => void;
  isSignerInviting: boolean;
  applyFinalDS: () => void;
  isActiveVersionForSign: boolean;
  stampVisible: boolean;
  setStampVisible: (v: boolean) => void;
  handleInsertStamp: () => void;
  availableUsers: RecipientOption[];
  isSigned: boolean | undefined;
  docCreator: ICorrespondencePerson | null;
  docId?: string | number;
  /** Разрешает ли роль пользователя в документе подписывать его */
  canSign: boolean;
}

export const SignerPanel = ({
  isOpen,
  hideTab,
  openLeft = false,
  onOpen,
  onClose,
  finalSigner,
  onAssignSigner,
  assignSelfAsSigner,
  inviteSigner,
  isSignerInviting,
  applyFinalDS,
  isActiveVersionForSign,
  stampVisible,
  setStampVisible,
  handleInsertStamp,
  availableUsers,
  isSigned,
  docCreator,
  docId,
  canSign,
}: IProps) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [search, setSearch] = useState("");
  const drawerRef = useRef<HTMLDivElement>(null);
  useAutoPositionDrawer({ isOpen, drawerRef });
  const filteredUsers = availableUsers
    .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 15);

  return (
    <>
      {!hideTab && (
        <div className="absolute z-20 right-0 translate-x-full top-[10px]">
          <motion.button
            onClick={isOpen ? onClose : onOpen}
            className={cn(
              "border border-slate-200 border-l-0 rounded-r-xl shadow-md px-2 py-3 h-[160px] cursor-pointer flex flex-col items-center gap-1.5 select-none transition-all duration-200 dark:border-th-high",
              isOpen
                ? "bg-slate-50 dark:bg-th-base"
                : "bg-white hover:bg-slate-50 dark:bg-th-raised dark:hover:bg-th-high"
            )}
            aria-label="Подписывающий"
          >
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: "oklch(0.6 0.25 250)" }}
            />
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
              Подписывающий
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
              className="ui-glass-overlay w-72 bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col dark:bg-th-raised dark:border-th-high"
              style={{ maxHeight: "var(--icc-panel-max-h, 70vh)" }}
              onClick={(e) => e.stopPropagation()}
            >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0 dark:border-th-high">
              <div className="flex items-center">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                  Подписывающий
                </span>
              </div>
              <button
                onClick={onClose}
                className="hover:bg-slate-100 rounded-lg p-1 transition-colors text-slate-400 hover:text-slate-700 dark:hover:bg-th-high dark:hover:text-slate-200"
                aria-label="Закрыть панель подписывающего"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center z-40 relative dark:border-th-high">
              <span className="text-xs text-slate-500 font-medium dark:text-slate-400">
                Назначить подписанта
              </span>
              <div className="flex items-center gap-1">
                <If is={docCreator && finalSigner?.id !== String(docCreator.id)}>
                  <Tooltip title="Назначить себя">
                    <span className="inline-flex flex-shrink-0">
                      <button
                        onClick={assignSelfAsSigner}
                        disabled={isSigned}
                        aria-label="Назначить себя"
                        className={cn(
                          "flex items-center justify-center w-7 h-7 rounded-lg transition-colors border",
                          isSigned
                            ? "bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed dark:bg-th-high dark:border-th-high"
                            : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:bg-th-raised dark:border-th-high dark:text-slate-400 dark:hover:bg-th-high dark:hover:text-slate-100"
                        )}
                      >
                        <User size={12} />
                      </button>
                    </span>
                  </Tooltip>
                </If>
                <button
                  onClick={() => setShowDropdown((v) => !v)}
                  disabled={isSigned}
                  className={cn(
                    "flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors",
                    isSigned
                      ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed dark:bg-th-base dark:border-th-high"
                      : "text-purple-600 bg-purple-50 border-purple-100 hover:bg-purple-100 dark:bg-purple-900/35 dark:text-purple-400 dark:border-purple-800/50"
                  )}
                >
                  <UserPlus size={12} />
                  <span>{finalSigner ? "Изменить" : "Назначить"}</span>
                </button>
                <AnimatePresence>
                  {showDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden w-64 dark:bg-th-raised dark:border-th-high"
                    >
                      <div className="p-2 border-b border-slate-100 dark:border-th-high">
                        <input
                          type="text"
                          placeholder="Поиск сотрудника..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          autoFocus
                          className="w-full text-sm px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-300 dark:bg-th-base dark:border-th-high"
                        />
                      </div>
                      <div className="max-h-48 overflow-y-auto py-1">
                        {filteredUsers.map((r) => (
                          <button
                            key={r.id}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              onAssignSigner(r);
                              setShowDropdown(false);
                              setSearch("");
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-purple-50 transition-colors text-left"
                          >
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 bg-purple-100 text-purple-700 dark:bg-purple-900/35 dark:text-purple-400">
                              {r.initials}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate dark:text-slate-100">
                                {r.name}
                              </p>
                              <p className="text-xs text-slate-500 truncate dark:text-slate-400">
                                {r.org}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 min-h-0">
              <If is={!finalSigner}>
                <div className="py-8 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-1.5 text-slate-400 text-xs dark:border-th-high">
                  <PenLine size={15} />
                  <span>Нажмите «Назначить»</span>
                </div>
              </If>

              <If is={!!finalSigner}>
                <SignerCard
                  signer={finalSigner!}
                  docId={docId}
                  isSignerInviting={isSignerInviting}
                  inviteSigner={inviteSigner}
                  applyFinalDS={applyFinalDS}
                  isActiveVersionForSign={isActiveVersionForSign}
                  stampVisible={stampVisible}
                  setStampVisible={setStampVisible}
                  handleInsertStamp={handleInsertStamp}
                  canSign={canSign}
                />
              </If>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
};
