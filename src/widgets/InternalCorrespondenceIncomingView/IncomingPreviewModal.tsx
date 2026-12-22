import React, { useRef } from "react";
import { If } from "@shared/ui";
import {
  FilePreviewModal,
  MountOnOpen,
  StampZoomOverlay,
  useAttachmentPreviewFile,
  CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE,
} from "@widgets/CreateInternalCorrespondence";

import { PAGE_WIDTH, PAGE_HEIGHT } from "./lib";

import { IncomingPreviewModalProps } from "./incomingPreviewModal/incomingPreviewModalModel";
import { useIncomingPreviewState } from "./incomingPreviewModal/useIncomingPreviewState";
import { PreviewHeaderToolbar } from "./incomingPreviewModal/PreviewHeaderToolbar";
import { PreviewSectionsToolbarBar } from "./incomingPreviewModal/PreviewSectionsToolbarBar";
import { PreviewApproversQuickBar } from "./incomingPreviewModal/PreviewApproversQuickBar";
import { PreviewActiveApproverPopover } from "./incomingPreviewModal/PreviewActiveApproverPopover";
import { PreviewThumbnailsSidebar } from "./incomingPreviewModal/PreviewThumbnailsSidebar";
import { PreviewFullApproversDrawer } from "./incomingPreviewModal/PreviewFullApproversDrawer";
import { PreviewStatusBar } from "./incomingPreviewModal/PreviewStatusBar";
import { PreviewSidePanels } from "./incomingPreviewModal/PreviewSidePanels";
import { PreviewPageSheet } from "./incomingPreviewModal/PreviewPageSheet";
import "./incomingPreviewModal/previewTheme.css";

export const IncomingPreviewModal: React.FC<IncomingPreviewModalProps> = (props) => {
  const {
    subject,
    inboundNumber,
    lastModified,
    fontSize = 14,
    onClose,
    signatures = [],
    approvals = [],
    versions = [],
    activeVersionId = null,
    onSelectVersion,
    panelsInToolbar = false,
    onTogglePanelsInToolbar,
    correspondenceId,
  } = props;

  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const panelsGroupRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const state = useIncomingPreviewState(props, {
    scrollRef,
    canvasRef,
    panelsGroupRef,
    pageRefs,
  });
  const previewFile = useAttachmentPreviewFile(state.previewAttachment);

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 99999 }}>
      {/* Подложка */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.65)",
          backdropFilter: "blur(6px)",
        }}
        onClick={onClose}
      />

      {/* Окно */}
      <div
        className="icv-preview"
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          right: 16,
          bottom: 16,
          background: "var(--icvp-bg-muted)",
          borderRadius: 20,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 32px 80px rgba(0,0,0,0.4)",
        }}
      >
        {/* Тулбар */}
        <PreviewHeaderToolbar
          subject={subject}
          inboundNumber={inboundNumber}
          scaleInput={state.scaleInput}
          onZoomOut={state.zoomOut}
          onZoomIn={state.zoomIn}
          onScaleInputChange={state.handleScaleInputChange}
          onScaleInputFocus={state.handleScaleInputFocus}
          onScaleInputBlur={state.handleScaleInputBlur}
          onScaleInputKeyDown={state.handleScaleInputKeyDown}
          onClose={onClose}
        />

        <If is={Boolean(panelsInToolbar)}>
          <PreviewSectionsToolbarBar
            sections={state.sections}
            panelsInToolbar={panelsInToolbar}
            onTogglePanelsInToolbar={onTogglePanelsInToolbar}
          />
        </If>

        <PreviewApproversQuickBar
          previewSigners={state.previewSigners}
          previewApprovers={state.previewApprovers}
          activeApprover={state.activeApprover}
          signedCount={state.signedCount}
          totalCount={state.totalCount}
          onToggleApprover={(a) =>
            state.setActiveApprover(state.activeApprover?.name === a.name ? null : a)
          }
          onOpenFullPanel={() => state.setApproversPanelOpen(true)}
        />

        <If is={!!state.activeApprover}>
          <PreviewActiveApproverPopover
            activeApprover={state.activeApprover}
            onClose={() => state.setActiveApprover(null)}
          />
        </If>

        {/* Контент */}
        <div
          style={{
            flex: 1,
            overflow: "hidden",
            display: "flex",
            position: "relative",
          }}
        >
          {/* Боковая лента миниатюр */}
          <PreviewThumbnailsSidebar
            sheets={state.sheets}
            currentPage={state.currentPage}
            onScrollToPage={state.scrollToPage}
          />

          {/* Область прокрутки страниц */}
          <div
            ref={scrollRef}
            style={{
              flex: 1,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "32px 48px",
              gap: 24,
              background: "var(--icvp-canvas)",
              position: "relative",
            }}
          >
            {state.sheets.map((pageHtml, idx) => (
              <div
                key={idx}
                ref={(el) => {
                  pageRefs.current[idx] = el;
                  if (idx === 0) {
                    canvasRef.current = el;
                  }
                }}
                style={{
                  width: PAGE_WIDTH * state.zoom,
                  height: PAGE_HEIGHT * state.zoom,
                  flexShrink: 0,
                  transition: "width 0.15s ease, height 0.15s ease",
                  position: "relative",
                }}
              >
                <If is={idx === 0}>
                  <PreviewSidePanels
                    state={state}
                    panelsGroupRef={panelsGroupRef}
                    panelsInToolbar={panelsInToolbar}
                    signatures={signatures}
                    approvals={approvals}
                    versions={versions}
                    activeVersionId={activeVersionId}
                    onSelectVersion={onSelectVersion}
                    correspondenceId={correspondenceId}
                  />
                </If>
                <PreviewPageSheet
                  state={state}
                  pageHtml={pageHtml}
                  idx={idx}
                  fontSize={fontSize}
                />
              </div>
            ))}
          </div>

          <PreviewFullApproversDrawer
            isOpen={state.approversPanelOpen}
            onClose={() => state.setApproversPanelOpen(false)}
            signedCount={state.signedCount}
            totalCount={state.totalCount}
            progressPct={state.progressPct}
            roleFilter={state.roleFilter}
            onRoleFilterChange={state.setRoleFilter}
            panelSearch={state.panelSearch}
            onPanelSearchChange={state.setPanelSearch}
            filteredSigners={state.filteredSigners}
            filteredApprovers={state.filteredApprovers}
          />
        </div>

        {/* Статус-бар */}
        <PreviewStatusBar
          sheetCount={state.sheets.length}
          lastModified={lastModified}
        />
      </div>

      <If is={!!state.previewAttachment}>
        <MountOnOpen open>
          <FilePreviewModal
            file={previewFile}
            onClose={() => state.setPreviewAttachment(null)}
            unavailableNotice={CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE}
          />
        </MountOnOpen>
      </If>

      <StampZoomOverlay
        src={state.zoomedStampSrc}
        onClose={() => state.setZoomedStampSrc(null)}
      />
    </div>
  );
};
