import React, { useRef, useState } from "react";
import { If, PageScrollRail, VisorInviteNoticeModal } from "@shared/ui";
import { downloadDocumentPdf } from "./lib";
import { EditorToolbar } from "./EditorToolbar";
import {
  useAttachmentPreviewFile,
  downloadAttachment,
  CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE,
  RelatedDocsBlock,
  FilePreviewModal,
  MountOnOpen,
} from "@widgets/CreateInternalCorrespondence";

import { RegistryItem } from "./incomingView/incomingViewModel";
import { useIncomingViewData } from "./incomingView/useIncomingViewData";
import { useIncomingViewState } from "./incomingView/useIncomingViewState";
import { IncomingViewHeader } from "./incomingView/IncomingViewHeader";
import {
  CreateAssignmentModal,
  IncomingPreviewModal,
  InviteVisorModal,
  LetterDetailsModal,
} from "./lazyModals";
import { IncomingViewCanvasPanels } from "./incomingView/IncomingViewCanvasPanels";

export const InternalCorrespondenceIncomingView = ({
  item,
  onBack,
}: {
  item: RegistryItem;
  onBack: () => void;
}) => {
  const [activeVersionId, setActiveVersionId] = useState<
    number | string | null
  >(null);

  const actionMenuRef = useRef<HTMLDivElement>(null);
  const rootScrollRef = useRef<HTMLDivElement>(null);
  const stickyHeaderRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const panelsGroupRef = useRef<HTMLDivElement>(null);

  const data = useIncomingViewData(item, activeVersionId);

  const state = useIncomingViewState({
    item,
    can: data.userContext.can,
    canCreateAssignment: data.canCreateAssignment,
    canInviteVisor: data.canInviteVisor,
    visors: data.visors,
    isVisorsAvailable: data.isVisorsAvailable,
    assignmentsCount: data.assignmentsCount,
    mappedAttachments: data.mappedAttachments,
    isResolvingBody: data.isResolvingBody,
    documentBody: data.documentBody,
    senderName: data.senderName,
    formattedSentDate: data.formattedSentDate,
    inboundNumber: data.inboundNumber,
    seenMutate: data.seenMutate,
    activeVersionId,
    setActiveVersionId,
    actionMenuRef,
    rootScrollRef,
    stickyHeaderRef,
    canvasRef,
    panelsGroupRef,
  });

  const previewFile = useAttachmentPreviewFile(state.previewAttachment);

  return (
    <div
      ref={rootScrollRef}
      className="ui-scroll-rail-host flex-1 overflow-y-auto bg-[#F8FAFC] dark:bg-th-base h-screen w-full flex flex-col"
    >
      <PageScrollRail scrollerRef={rootScrollRef} />
      {/* Просмотр: полноэкранное модальное окно */}
      <If is={state.showPreview}>
        <MountOnOpen open>
          <IncomingPreviewModal
            subject={item.subject || ""}
            inboundNumber={data.inboundNumber}
            lastModified={data.formattedSentDate}
            html={data.documentBody}
            fontSize={14}
            onClose={() => state.setShowPreview(false)}
            signatures={data.signatures}
            approvals={data.approvals}
            versions={data.docVersions}
            activeVersionId={state.activeVersionId}
            onSelectVersion={(versionId) => {
              state.setActiveVersionId(versionId);
            }}
            panelsInToolbar={state.panelsInToolbar}
            onTogglePanelsInToolbar={state.setPanelsInToolbar}
            attachments={item.attachments || []}
            correspondenceId={item.id}
          />
        </MountOnOpen>
      </If>

      {/* Верхняя шапка страницы */}
      <IncomingViewHeader
        onBack={onBack}
        onOpenPreview={() => state.setShowPreview(true)}
        onOpenDetails={() => state.setDetailsOpen(true)}
        isResolvingBody={data.isResolvingBody}
        repliedUsers={data.repliedUsers}
        forwardedUsers={data.forwardedUsers}
        acknowledgedUsers={data.acknowledgedUsers}
        showActionMenu={state.showActionMenu}
        onToggleActionMenu={() => state.setShowActionMenu((v) => !v)}
        actionMenuRef={actionMenuRef}
        visibleActionItems={data.visibleActionItems}
        onActionClick={state.handleAction}
        onDownloadPdf={() =>
          downloadDocumentPdf(data.documentBody, 14, item.subject || "")
        }
      />

      <MountOnOpen open={state.detailsOpen}>
        <LetterDetailsModal
          open={state.detailsOpen}
          onClose={() => state.setDetailsOpen(false)}
          item={item}
          senderName={data.senderName}
          senderInitials={data.senderInitials}
          inboundNumber={data.inboundNumber}
          formattedSentDate={data.formattedSentDate}
          ccRecipientsList={data.ccRecipientsList}
        />
      </MountOnOpen>

      {/* Связанные документы */}
      <If is={data.relatedDocs.length > 0}>
        <RelatedDocsBlock
          variant="fullWidth"
          relatedDocuments={data.relatedDocs}
          currentDoc={{
            id: item.id,
            kind: "incoming",
            date: item.sent_at || (item as any).doc_date || (item as any).created_at,
            reg_number: item.reg_number,
            subject: item.subject,
          }}
        />
      </If>

      {/* Тулбар просмотра и панели разделов */}
      <div ref={stickyHeaderRef} className="sticky top-0 z-[70] bg-white dark:bg-th-raised">
        <EditorToolbar
          panelsInToolbar={state.panelsInToolbar}
          onTogglePanelsInToolbar={state.setPanelsInToolbar}
          sections={state.sections}
        />
      </div>

      {/* Рабочая область: холст и боковые панели */}
      <IncomingViewCanvasPanels
        isResolvingBody={data.isResolvingBody}
        documentBody={data.documentBody}
        canvasRef={canvasRef}
        panelsGroupRef={panelsGroupRef}
        panelsInToolbar={state.panelsInToolbar}
        signersOpen={state.signersOpen}
        openSigners={state.openSigners}
        setSignersOpen={state.setSignersOpen}
        signatures={data.signatures}
        approversOpen={state.approversOpen}
        openApprovers={state.openApprovers}
        setApproversOpen={state.setApproversOpen}
        approvals={data.approvals}
        showTaskPanel={state.showTaskPanel}
        setShowTaskPanel={state.setShowTaskPanel}
        openTask={state.openTask}
        assignmentsCount={data.assignmentsCount}
        visorsOpen={state.visorsOpen}
        setVisorsOpen={state.setVisorsOpen}
        visors={data.visors}
        attachmentsOpen={state.attachmentsOpen}
        openAttachments={state.openAttachments}
        setAttachmentsOpen={state.setAttachmentsOpen}
        mappedAttachments={data.mappedAttachments}
        onPreviewAttachment={(file) => state.setPreviewAttachment(file)}
        onDownloadAttachment={(file) => downloadAttachment(file)}
        versionsOpen={state.versionsOpen}
        openVersions={state.openVersions}
        setVersionsOpen={state.setVersionsOpen}
        docVersions={data.docVersions}
        activeVersionId={state.activeVersionId}
        onSelectVersion={(versionId) => state.setActiveVersionId(versionId)}
        correspondenceId={item.id}
        loadingVisors={data.loadingVisors}
        canInviteVisor={data.canInviteVisor}
      />

      {/* Модальное окно предпросмотра вложения */}
      <If is={!!state.previewAttachment}>
        <MountOnOpen open>
          <FilePreviewModal
            file={previewFile}
            onClose={() => state.setPreviewAttachment(null)}
            unavailableNotice={CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE}
          />
        </MountOnOpen>
      </If>

      <MountOnOpen open={state.showCreateAssignment}>
        <CreateAssignmentModal
          open={state.showCreateAssignment}
          onClose={() => state.setShowCreateAssignment(false)}
          correspondenceId={item.id}
        />
      </MountOnOpen>

      <MountOnOpen open={state.showInviteVisor}>
        <InviteVisorModal
          open={state.showInviteVisor}
          onClose={() => state.setShowInviteVisor(false)}
          correspondenceId={item.id}
          visors={data.visors}
        />
      </MountOnOpen>

      {/* Модалка уведомления о необходимости визирования */}
      <VisorInviteNoticeModal
        open={state.showVisorNotice}
        onClose={() => state.setShowVisorNotice(false)}
        onInviteVisor={
          data.canInviteVisor ? () => state.setShowInviteVisor(true) : undefined
        }
      />
    </div>
  );
};
