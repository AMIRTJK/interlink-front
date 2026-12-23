import React, { useState, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import type { TDocumentVersion } from "@entities/correspondence";
import { VersionItem } from "./VersionItem";
import { VersionAuthorFilter, type IVersionAuthor } from "./versionsPanel/VersionAuthorFilter";
import { useAutoPositionDrawer } from "../lib/useAutoPositionDrawer";
import { PANEL_TAB_TOP, PANEL_DRAWER_TOP_IN_TOOLBAR } from "../lib/constants";

interface IProps {
  isOpen: boolean;
  showVersionCompareSides?: boolean;
  hideTab?: boolean;
  openLeft?: boolean;
  onOpen: () => void;
  onClose: () => void;
  versions: TDocumentVersion[];
  activeVersionId: number | string | null;
  signedVersionId: number | string | null;
  onSelectVersion: (content: string, id: number | string) => void;
  onSetVersionForSign: (id: number | string) => void;
  onApproveVersion?: (versionId: number | string) => void;
  canApprove?: boolean;
  approvingVersionId?: number | string | null;
  isSelectingVersion: boolean;
  isSigned: boolean | undefined;
}

export const VersionsPanel = ({
  isOpen,
  showVersionCompareSides = false,
  hideTab,
  openLeft = true,
  onOpen,
  onClose,
  versions = [],
  activeVersionId,
  signedVersionId,
  onSelectVersion,
  onSetVersionForSign,
  onApproveVersion,
  canApprove = false,
  approvingVersionId = null,
  isSelectingVersion,
  isSigned,
}: IProps) => {
  const [showAuthorDropdown, setShowAuthorDropdown] = useState(false);
  const [selectedAuthorId, setSelectedAuthorId] = useState<string | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  useAutoPositionDrawer({ isOpen, drawerRef });

  const versionAuthors = useMemo(() => {
    const map = new Map<string, IVersionAuthor>();
    versions.forEach((v) => {
      const auth = v.author;
      if (!auth?.id) return;
      const id = String(auth.id);
      const existing = map.get(id);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(id, { id, name: auth.name, count: 1 });
      }
    });
    return Array.from(map.values());
  }, [versions]);

  const filteredVersions = useMemo(() => {
    if (!selectedAuthorId) return versions;
    return versions.filter((v) => String(v.author?.id) === selectedAuthorId);
  }, [versions, selectedAuthorId]);

  const latestVersionId = useMemo(
    () => versions[versions.length - 1]?.id ?? null,
    [versions],
  );

  return (
    <>
      {!hideTab && (
        <div className="absolute z-20 left-0 -translate-x-full top-[190px]">
          <motion.button
            onClick={isOpen ? onClose : onOpen}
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
              className="ui-glass-overlay w-[320px] h-[520px] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col dark:bg-th-raised dark:border-th-high"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0 dark:border-th-high">
              <div className="flex items-center">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                  История версий
                </span>
                <span className="bg-slate-100 text-slate-600 text-xs rounded-full px-2 py-0.5 ml-2 font-medium dark:bg-th-high dark:text-slate-300">
                  {versions.length}
                </span>
              </div>
              <button
                onClick={onClose}
                className="hover:bg-slate-100 rounded-lg p-1 transition-colors text-slate-400 hover:text-slate-700 cursor-pointer dark:hover:bg-th-high dark:hover:text-slate-200"
                aria-label="Закрыть панель версий"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-slate-100 flex justify-between items-center z-40 relative dark:border-th-high">
              <span className="text-xs text-slate-500 font-medium dark:text-slate-400">
                Версии документа
              </span>
              <If is={versionAuthors.length > 0}>
                <VersionAuthorFilter
                  versionAuthors={versionAuthors}
                  selectedAuthorId={selectedAuthorId}
                  setSelectedAuthorId={setSelectedAuthorId}
                  showAuthorDropdown={showAuthorDropdown}
                  setShowAuthorDropdown={setShowAuthorDropdown}
                />
              </If>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 min-h-0 custom-scrollbar">
              <If is={filteredVersions.length === 0}>
                <p className="text-xs text-slate-400 text-center py-4">
                  Нет версий от этого автора
                </p>
              </If>
              <If is={filteredVersions.length > 0}>
                {filteredVersions.map((v) => (
                  <VersionItem
                    key={v.id}
                    version={v}
                    activeVersionId={activeVersionId}
                    latestVersionId={latestVersionId}
                    showVersionCompareSides={showVersionCompareSides}
                    signedVersionId={signedVersionId}
                    isSelectingVersion={isSelectingVersion}
                    isSigned={isSigned}
                    onSelectVersion={onSelectVersion}
                    onSetVersionForSign={onSetVersionForSign}
                    onApproveVersion={onApproveVersion}
                    canApprove={canApprove}
                    isApproving={approvingVersionId != null && String(approvingVersionId) === String(v.id)}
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
