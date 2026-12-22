import { downloadAttachment } from "@entities/correspondence";
import { AttachmentsPanel } from "../../AttachmentsPanel";
import { IncomingLettersPanel } from "../../IncomingLettersPanel";
import { VersionsPanel } from "../../VersionsPanel";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

type TProps = Pick<
  TComposeVm,
  | "id"
  | "panelsInToolbar"
  | "isReadOnly"
  | "isSigned"
  | "incomingOpen"
  | "setIncomingOpen"
  | "handleOpenIncoming"
  | "attachedIncomingLetters"
  | "addIncomingLetter"
  | "removeIncomingLetter"
  | "handleAttachIncomingLetters"
  | "versionsOpen"
  | "setVersionsOpen"
  | "handleOpenVersions"
  | "showVersionCompareSides"
  | "allVersions"
  | "activeVersionId"
  | "signedVersionId"
  | "handleSelectVersion"
  | "handleSetVersionForSign"
  | "handleApproveVersion"
  | "canApproveDocument"
  | "myApproverRecord"
  | "approvingVersionId"
  | "isSelectingVersion"
  | "attachmentsOpen"
  | "setAttachmentsOpen"
  | "handleOpenAttachments"
  | "attachments"
  | "setAttachments"
  | "setPreviewAttachment"
  | "fileInputRef"
>;

/** Панели материалов документа: входящие письма, история версий и вложения. */
export const MaterialsPanels = ({
  id,
  panelsInToolbar,
  isReadOnly,
  isSigned,
  incomingOpen,
  setIncomingOpen,
  handleOpenIncoming,
  attachedIncomingLetters,
  addIncomingLetter,
  removeIncomingLetter,
  handleAttachIncomingLetters,
  versionsOpen,
  setVersionsOpen,
  handleOpenVersions,
  showVersionCompareSides,
  allVersions,
  activeVersionId,
  signedVersionId,
  handleSelectVersion,
  handleSetVersionForSign,
  handleApproveVersion,
  canApproveDocument,
  myApproverRecord,
  approvingVersionId,
  isSelectingVersion,
  attachmentsOpen,
  setAttachmentsOpen,
  handleOpenAttachments,
  attachments,
  setAttachments,
  setPreviewAttachment,
  fileInputRef,
}: TProps) => (
  <>
    <IncomingLettersPanel
      isOpen={incomingOpen}
      hideTab={panelsInToolbar}
      openLeft={true}
      onOpen={handleOpenIncoming}
      onClose={() => setIncomingOpen(false)}
      attachedLetters={attachedIncomingLetters}
      onAddLetter={addIncomingLetter}
      onRemoveLetter={removeIncomingLetter}
      onSaveLetters={handleAttachIncomingLetters}
      docId={id}
    />
    <VersionsPanel
      isOpen={versionsOpen}
      showVersionCompareSides={showVersionCompareSides}
      hideTab={panelsInToolbar}
      openLeft={true}
      onOpen={handleOpenVersions}
      onClose={() => setVersionsOpen(false)}
      versions={allVersions}
      activeVersionId={activeVersionId}
      signedVersionId={signedVersionId}
      onSelectVersion={handleSelectVersion}
      onSetVersionForSign={handleSetVersionForSign}
      onApproveVersion={handleApproveVersion}
      canApprove={Boolean(
        canApproveDocument && myApproverRecord?.approvalRecordId,
      )}
      approvingVersionId={approvingVersionId}
      isSelectingVersion={isSelectingVersion}
      isSigned={isSigned}
    />
    <AttachmentsPanel
      isOpen={attachmentsOpen}
      hideTab={panelsInToolbar}
      openLeft={true}
      onOpen={handleOpenAttachments}
      onClose={() => setAttachmentsOpen(false)}
      attachments={attachments}
      onPreview={setPreviewAttachment}
      onDownload={downloadAttachment}
      onUpload={() => fileInputRef.current?.click()}
      onRemove={(file) =>
        setAttachments((prev) =>
          prev.filter((f) => f.id !== file.id),
        )
      }
      isReadOnly={isReadOnly}
    />
  </>
);
