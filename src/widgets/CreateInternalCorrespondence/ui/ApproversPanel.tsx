import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, X } from "lucide-react";
import {
  ApprovalVersionNotice,
  IApprovalVersionWarning,
} from "@entities/correspondence";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import type { Approver, RecipientOption } from "../types";
import { ApproverItem } from "./ApproverItem";
import { useAutoPositionDrawer } from "../lib/useAutoPositionDrawer";
import { PANEL_TAB_TOP, PANEL_DRAWER_TOP_IN_TOOLBAR } from "../lib/constants";

interface IProps {
  isOpen: boolean;
  hideTab?: boolean;
  openLeft?: boolean;
  onOpen: () => void;
  onClose: () => void;
  approvers: Approver[];
  onAddApprover: (r: RecipientOption) => void;
  onRemoveApprover: (id: string) => void;
  availableUsers: RecipientOption[];
  inviteApprover: (vars: { docId: string | number; users: number[] }) => void;
  isApproverInviting: boolean;
  docId?: string | number;
  /** Разрешает ли роль пользователя в документе согласовывать его */
  canApprove?: boolean;
  /** Версия, открытая в редакторе: с ней сравнивается версия решения. */
  activeVersionId?: string | number | null;
  /** Расхождение версии в редакторе с версиями прошлых согласований. */
  approvalVersionWarning?: IApprovalVersionWarning | null;
}

export const ApproversPanel = ({
  isOpen,
  hideTab,
  openLeft = false,
  onOpen,
  onClose,
  approvers,
  onAddApprover,
  onRemoveApprover,
  availableUsers,
  inviteApprover,
  isApproverInviting,
  docId,
  canApprove,
  activeVersionId,
  approvalVersionWarning,
}: IProps) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [search, setSearch] = useState("");
  const drawerRef = useRef<HTMLDivElement>(null);
  useAutoPositionDrawer({ isOpen, drawerRef });

  const availableApprovers = availableUsers.filter(
    (r) =>
      !approvers.some((a) => a.id === r.id) &&
      (r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.org.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <>
      {!hideTab && (
        <div className="absolute z-20 right-0 translate-x-full top-[190px]">
          <motion.button
            onClick={isOpen ? onClose : onOpen}
            className={cn(
              "border border-slate-200 border-l-0 rounded-r-xl shadow-md px-2 py-3 h-[160px] cursor-pointer flex flex-col items-center gap-1.5 select-none transition-all duration-200 dark:border-th-high",
              isOpen
                ? "bg-slate-50 dark:bg-th-base"
                : "bg-white hover:bg-slate-50 dark:bg-th-raised dark:hover:bg-th-high",
            )}
            aria-label="Согласующие"
          >
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: "oklch(0.828 0.189 84.429)" }}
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
              Согласующие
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
              top: hideTab ? PANEL_DRAWER_TOP_IN_TOOLBAR : PANEL_TAB_TOP.second,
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
              style={{
                maxHeight: "var(--icc-panel-max-h, 70vh)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0 dark:border-th-high">
              <div className="flex items-center">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                  Согласующие
                </span>
                <span className="bg-slate-100 text-slate-600 text-xs rounded-full px-2 py-0.5 ml-2 font-medium dark:bg-th-high dark:text-slate-300">
                  {approvers.length}
                </span>
              </div>
              <button
                onClick={onClose}
                className="hover:bg-slate-100 rounded-lg p-1 transition-colors text-slate-400 hover:text-slate-700 dark:hover:bg-th-high dark:hover:text-slate-200"
                aria-label="Закрыть панель согласующих"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center z-40 relative dark:border-th-high">
              <span className="text-xs text-slate-500 font-medium dark:text-slate-400">
                Список согласующих
              </span>
              <div className="relative">
                <button
                  onClick={() => setShowDropdown((v) => !v)}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-th-accent-600 bg-th-accent-50 border border-th-accent-100 rounded-lg hover:bg-th-accent-100 transition-colors dark:bg-th-accent-900/35 dark:text-th-accent-400 dark:border-th-accent-800/50"
                >
                  <UserPlus size={12} />
                  <span>Добавить</span>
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
                          placeholder="Поиск..."
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          autoFocus
                          className="w-full text-sm px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-th-accent-200 focus:border-th-accent-300 dark:bg-th-base dark:border-th-high"
                        />
                      </div>
                      <div className="max-h-48 overflow-y-auto py-1">
                        <If is={availableApprovers.length === 0}>
                          <p className="text-xs text-slate-400 text-center py-4">
                            Нет доступных
                          </p>
                        </If>
                        <If is={availableApprovers.length > 0}>
                          {availableApprovers.map((r) => (
                            <button
                              key={r.id}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                onAddApprover(r);
                                setShowDropdown(false);
                                setSearch("");
                              }}
                              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-th-accent-50 transition-colors text-left"
                            >
                              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 bg-slate-100 text-slate-700 dark:bg-th-high dark:text-slate-200">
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
                        </If>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 min-h-0">
              <If is={canApprove && !!approvalVersionWarning?.hasMismatch}>
                <ApprovalVersionNotice warning={approvalVersionWarning ?? null} />
              </If>
              <If is={approvers.length === 0}>
                <div className="py-8 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-1.5 text-slate-400 text-xs text-center px-4 dark:border-th-high">
                  <UserPlus size={15} />
                  <span>Нет согласующих для этой версии</span>
                </div>
              </If>
              <If is={approvers.length > 0}>
                {approvers.map((approver, idx) => (
                  <ApproverItem
                    key={approver.id}
                    approver={approver}
                    idx={idx}
                    docId={docId}
                    isApproverInviting={isApproverInviting}
                    inviteApprover={inviteApprover}
                    onRemoveApprover={onRemoveApprover}
                    activeVersionId={activeVersionId}
                  />
                ))}
              </If>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </>
  );
};
