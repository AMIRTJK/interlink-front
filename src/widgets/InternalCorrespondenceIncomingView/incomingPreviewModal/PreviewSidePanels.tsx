import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";
import {
  downloadAttachment,
  type ICorrespondenceApproval,
  type ICorrespondenceSignature,
} from "@entities/correspondence";
import { ApproversPanel } from "../ApproversPanel";
import { SignersPanel } from "../SignersPanel";
import { VersionsPanel, type IVersionsPanelItem } from "../VersionsPanel";
import { TaskPanel } from "../TaskPanel";
import { AttachmentsPanel } from "../AttachmentsPanel";
import { IncomingPreviewModalProps } from "./incomingPreviewModalModel";
import type { TIncomingPreviewState } from "./useIncomingPreviewState";

interface IProps {
  state: TIncomingPreviewState;
  panelsGroupRef: React.RefObject<HTMLDivElement | null>;
  panelsInToolbar: boolean;
  signatures: ICorrespondenceSignature[];
  approvals: ICorrespondenceApproval[];
  versions: IVersionsPanelItem[];
  activeVersionId: number | string | null;
  onSelectVersion: IncomingPreviewModalProps["onSelectVersion"];
  correspondenceId: IncomingPreviewModalProps["correspondenceId"];
}

export const PreviewSidePanels: React.FC<IProps> = ({
  state,
  panelsGroupRef,
  panelsInToolbar,
  signatures,
  approvals,
  versions,
  activeVersionId,
  onSelectVersion,
  correspondenceId,
}) => {
  return (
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
        isOpen={state.signersOpen}
        hideTab={panelsInToolbar}
        onOpen={state.openSigners}
        onClose={() => state.setSignersOpen(false)}
        signatures={signatures}
      />
      <ApproversPanel
        isOpen={state.approversOpen}
        hideTab={panelsInToolbar}
        onOpen={state.openApprovers}
        onClose={() => state.setApproversOpen(false)}
        approvals={approvals}
        activeVersionId={activeVersionId}
      />
      <If is={!panelsInToolbar}>
        <div className="absolute z-20 left-0 -translate-x-full" style={{ top: 10 }}>
          <motion.button
            onClick={() =>
              state.showTaskPanel
                ? state.setShowTaskPanel(false)
                : state.openTask()
            }
            whileHover={{ scale: 1.02 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 24,
            }}
            className={cn(
              "bg-white border border-slate-200 border-r-0 rounded-l-xl shadow-md px-2 py-3 h-[160px] flex flex-col items-center gap-1.5 select-none transition-all duration-200 cursor-pointer dark:bg-th-raised dark:border-th-high",
              !state.showTaskPanel && "hover:bg-slate-50 dark:hover:bg-th-high"
            )}
            aria-label="Поручение"
          >
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-th-accent-500" />
            <span
              style={{
                writingMode: "vertical-rl",
                textOrientation: "mixed",
                fontSize: 11,
                fontWeight: 600,
                color: "var(--icvp-text-3)",
                letterSpacing: "0.08em",
              }}
            >
              Поручение
            </span>
          </motion.button>
        </div>
      </If>
      <VersionsPanel
        isOpen={state.versionsOpen}
        hideTab={panelsInToolbar}
        onOpen={state.openVersions}
        onClose={() => state.setVersionsOpen(false)}
        versions={versions}
        activeVersionId={activeVersionId}
        onSelectVersion={(versionId) => {
          if (onSelectVersion) {
            onSelectVersion(versionId);
          }
        }}
      />
      <AnimatePresence>
        <If is={state.showTaskPanel}>
          <TaskPanel
            onClose={() => state.setShowTaskPanel(false)}
            correspondenceId={correspondenceId || ""}
          />
        </If>
      </AnimatePresence>
      <AttachmentsPanel
        isOpen={state.attachmentsOpen}
        hideTab={panelsInToolbar}
        onOpen={state.openAttachments}
        onClose={() => state.setAttachmentsOpen(false)}
        attachments={state.mappedAttachments}
        onPreview={(file) => state.setPreviewAttachment(file)}
        onDownload={(file) => downloadAttachment(file)}
      />
    </div>
  );
};
