import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import { DocumentCanvas } from "../DocumentCanvas";
import {
  PAGE_WIDTH,
  type AttachedFile,
  type ICorrespondenceApproval,
  type ICorrespondenceSignature,
  type TDocumentVersion,
} from "@entities/correspondence";
import type { IVisorUser } from "../model";
import { ApproversPanel } from "../ApproversPanel";
import { SignersPanel } from "../SignersPanel";
import { VersionsPanel } from "../VersionsPanel";
import { TaskPanel } from "../TaskPanel";
import { VisorsPanel } from "../VisorsPanel";
import { AttachmentsPanel } from "../AttachmentsPanel";

interface IProps {
  isResolvingBody: boolean;
  documentBody: string;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  panelsGroupRef: React.RefObject<HTMLDivElement | null>;
  panelsInToolbar: boolean;
  signersOpen: boolean;
  openSigners: () => void;
  setSignersOpen: (val: boolean) => void;
  signatures: ICorrespondenceSignature[];
  approversOpen: boolean;
  openApprovers: () => void;
  setApproversOpen: (val: boolean) => void;
  approvals: ICorrespondenceApproval[];
  showTaskPanel: boolean;
  setShowTaskPanel: (val: boolean) => void;
  openTask: () => void;
  assignmentsCount: number;
  visorsOpen: boolean;
  setVisorsOpen: (val: boolean) => void;
  visors: IVisorUser[];
  attachmentsOpen: boolean;
  openAttachments: () => void;
  setAttachmentsOpen: (val: boolean) => void;
  mappedAttachments: AttachedFile[];
  onPreviewAttachment: (file: AttachedFile) => void;
  onDownloadAttachment: (file: AttachedFile) => void;
  versionsOpen: boolean;
  openVersions: () => void;
  setVersionsOpen: (val: boolean) => void;
  docVersions: TDocumentVersion[];
  activeVersionId: number | string | null;
  onSelectVersion: (id: number | string) => void;
  correspondenceId: number | string;
  loadingVisors: boolean;
  canInviteVisor: boolean;
}

export const IncomingViewCanvasPanels: React.FC<IProps> = ({
  isResolvingBody,
  documentBody,
  canvasRef,
  panelsGroupRef,
  panelsInToolbar,
  signersOpen,
  openSigners,
  setSignersOpen,
  signatures,
  approversOpen,
  openApprovers,
  setApproversOpen,
  approvals,
  showTaskPanel,
  setShowTaskPanel,
  openTask,
  assignmentsCount,
  visorsOpen,
  setVisorsOpen,
  visors,
  attachmentsOpen,
  openAttachments,
  setAttachmentsOpen,
  mappedAttachments,
  onPreviewAttachment,
  onDownloadAttachment,
  versionsOpen,
  openVersions,
  setVersionsOpen,
  docVersions,
  activeVersionId,
  onSelectVersion,
  correspondenceId,
  loadingVisors,
  canInviteVisor,
}) => {
  return (
    <div className="flex flex-1 w-full relative">
      <div className="flex-1 overflow-x-auto bg-[#E8EAED] dark:bg-th-deep flex items-start justify-center py-8 px-8">
        {isResolvingBody ? (
          <div className="flex flex-col items-center gap-2 text-slate-400 py-20">
            <Loader2 size={22} className="animate-spin text-th-accent-500" />
            <span className="text-xs font-semibold">
              Загрузка документа...
            </span>
          </div>
        ) : (
          <div
            ref={canvasRef}
            className="relative shrink-0"
            style={{ width: PAGE_WIDTH }}
          >
            <DocumentCanvas html={documentBody} />
            <div
              ref={panelsGroupRef}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 0,
                zIndex: 500,
                willChange: "transform",
              }}
            >
              <SignersPanel
                isOpen={signersOpen}
                hideTab={panelsInToolbar}
                onOpen={openSigners}
                onClose={() => setSignersOpen(false)}
                signatures={signatures}
              />
              <ApproversPanel
                isOpen={approversOpen}
                hideTab={panelsInToolbar}
                onOpen={openApprovers}
                onClose={() => setApproversOpen(false)}
                approvals={approvals}
                activeVersionId={activeVersionId}
              />
              {!panelsInToolbar && (
                <div className="absolute z-20 left-0 -translate-x-full" style={{ top: 10 }}>
                    <motion.button
                      onClick={() =>
                        showTaskPanel ? setShowTaskPanel(false) : openTask()
                      }
                      whileHover={{ scale: 1.02 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 24,
                      }}
                      className={cn(
                        "bg-white border border-slate-200 border-r-0 rounded-l-xl shadow-md px-2 py-3 h-[160px] flex flex-col items-center gap-1.5 select-none transition-all duration-200 cursor-pointer dark:bg-th-raised dark:border-th-high",
                        !showTaskPanel && "hover:bg-slate-50 dark:hover:bg-th-high"
                      )}
                      aria-label="Поручение"
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-th-accent-500" />
                        <If is={assignmentsCount > 0}>
                          <span className="w-4 h-4 rounded-full bg-th-accent-500 text-white text-[9px] font-bold flex items-center justify-center">
                            {assignmentsCount}
                          </span>
                        </If>
                      </div>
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
                        Поручение
                      </span>
                    </motion.button>
                </div>
              )}

              <AttachmentsPanel
                isOpen={attachmentsOpen}
                hideTab={panelsInToolbar}
                openLeft={true}
                onOpen={openAttachments}
                onClose={() => setAttachmentsOpen(false)}
                attachments={mappedAttachments}
                onPreview={onPreviewAttachment}
                onDownload={onDownloadAttachment}
              />

              <VersionsPanel
                isOpen={versionsOpen}
                hideTab={panelsInToolbar}
                onOpen={openVersions}
                onClose={() => setVersionsOpen(false)}
                versions={docVersions}
                activeVersionId={activeVersionId}
                onSelectVersion={onSelectVersion}
              />
              <AnimatePresence>
                {showTaskPanel && (
                  <TaskPanel
                    correspondenceId={correspondenceId}
                    onClose={() => setShowTaskPanel(false)}
                  />
                )}
              </AnimatePresence>

              <AnimatePresence>
                {visorsOpen && (
                  <VisorsPanel
                    correspondenceId={correspondenceId}
                    visors={visors}
                    isLoading={Boolean(loadingVisors)}
                    canInvite={canInviteVisor}
                    onClose={() => setVisorsOpen(false)}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
