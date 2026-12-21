import { ApproversPanel } from "../../ApproversPanel";
import { CommentsPanel } from "../../CommentsPanel";
import { SignerPanel } from "../../SignerPanel";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

type TProps = Pick<
  TComposeVm,
  | "id"
  | "panelsInToolbar"
  | "approversOpen"
  | "setApproversOpen"
  | "handleOpenApprovers"
  | "currentVersionApprovers"
  | "addApprover"
  | "setApprovers"
  | "activeVersionId"
  | "activeVersion"
  | "availableUsers"
  | "inviteApprover"
  | "isApproverInviting"
  | "canApproveDocument"
  | "approvalVersionWarning"
  | "commentsOpen"
  | "setCommentsOpen"
  | "handleOpenComments"
  | "currentUserId"
  | "signerOpen"
  | "setSignerOpen"
  | "handleOpenSigner"
  | "finalSigner"
  | "setFinalSigner"
  | "assignSelfAsSigner"
  | "inviteSigner"
  | "isSignerInviting"
  | "applyFinalDS"
  | "isActiveVersionForSign"
  | "stampVisible"
  | "setStampVisible"
  | "handleInsertStamp"
  | "isSigned"
  | "docCreator"
  | "canSignDocument"
>;

/** Панели маршрута документа: согласующие, комментарии и подписывающий. */
export const WorkflowPanels = ({
  id,
  panelsInToolbar,
  approversOpen,
  setApproversOpen,
  handleOpenApprovers,
  currentVersionApprovers,
  addApprover,
  setApprovers,
  activeVersionId,
  activeVersion,
  availableUsers,
  inviteApprover,
  isApproverInviting,
  canApproveDocument,
  approvalVersionWarning,
  commentsOpen,
  setCommentsOpen,
  handleOpenComments,
  currentUserId,
  signerOpen,
  setSignerOpen,
  handleOpenSigner,
  finalSigner,
  setFinalSigner,
  assignSelfAsSigner,
  inviteSigner,
  isSignerInviting,
  applyFinalDS,
  isActiveVersionForSign,
  stampVisible,
  setStampVisible,
  handleInsertStamp,
  isSigned,
  docCreator,
  canSignDocument,
}: TProps) => (
  <>
    <ApproversPanel
      isOpen={approversOpen}
      hideTab={panelsInToolbar}
      openLeft={false}
      onOpen={handleOpenApprovers}
      onClose={() => setApproversOpen(false)}
      approvers={currentVersionApprovers}
      onAddApprover={addApprover}
      onRemoveApprover={(approverId) =>
        setApprovers((prev) =>
          prev.filter((a) => {
            if (a.id !== approverId) return true;
            if (a.versionId != null && activeVersionId != null) {
              return String(a.versionId) !== String(activeVersionId);
            }
            return false;
          }),
        )
      }
      availableUsers={availableUsers}
      inviteApprover={inviteApprover}
      isApproverInviting={isApproverInviting}
      docId={id}
      canApprove={canApproveDocument}
      activeVersionId={activeVersion?.id ?? null}
      approvalVersionWarning={approvalVersionWarning}
    />
    <CommentsPanel
      isOpen={commentsOpen}
      hideTab={panelsInToolbar}
      openLeft={false}
      onOpen={handleOpenComments}
      onClose={() => setCommentsOpen(false)}
      docId={id}
      currentUserId={currentUserId}
    />
    <SignerPanel
      isOpen={signerOpen}
      hideTab={panelsInToolbar}
      openLeft={false}
      onOpen={handleOpenSigner}
      onClose={() => setSignerOpen(false)}
      finalSigner={finalSigner}
      onAssignSigner={(r) =>
        setFinalSigner({
          id: r.id,
          name: r.name,
          role: r.org,
          initials: r.initials,
          color: "bg-purple-100 text-purple-700 dark:bg-purple-900/35 dark:text-purple-400",
          dsApplied: false,
          dsLoading: false,
          isInvited: false,
        })
      }
      assignSelfAsSigner={assignSelfAsSigner}
      inviteSigner={inviteSigner}
      isSignerInviting={isSignerInviting}
      applyFinalDS={applyFinalDS}
      isActiveVersionForSign={isActiveVersionForSign}
      stampVisible={stampVisible}
      setStampVisible={setStampVisible}
      handleInsertStamp={handleInsertStamp}
      availableUsers={availableUsers}
      isSigned={isSigned}
      docCreator={docCreator}
      docId={id}
      canSign={canSignDocument}
    />
  </>
);
