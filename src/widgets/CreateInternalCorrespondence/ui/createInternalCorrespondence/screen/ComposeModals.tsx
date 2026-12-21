import { Send } from "lucide-react";

import { FilePreviewModal } from "@features/Profile";
import { If } from "@shared/ui";

import {
  CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE,
  useAttachmentPreviewFile,
} from "../../../lib/utils";
import { ApprovalConfirmModal } from "../../ApprovalConfirmModal";
import { CancelSignatureModal } from "../../CancelSignatureModal";
import { ConfirmationModal } from "../../ConfirmationModal";
import { DeclineReasonModal } from "../../DeclineReasonModal";
import { RecipientSelectModal } from "../../RecipientSelectModal";
import { ParagraphSettingsModal } from "../paragraphDialog";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

type TProps = Pick<
  TComposeVm,
  | "showCancelSignConfirm"
  | "setShowCancelSignConfirm"
  | "handleConfirmCancelSignature"
  | "isCancellingSign"
  | "showSendConfirm"
  | "setShowSendConfirm"
  | "sendCorrespondence"
  | "paragraphDialogOpen"
  | "paragraphInitialFormat"
  | "paragraphLevelDisabled"
  | "applyParagraphFormat"
  | "closeParagraphDialog"
  | "showRecipientModal"
  | "setShowRecipientModal"
  | "availableUsers"
  | "to"
  | "setTo"
  | "cc"
  | "setCc"
  | "loadingUsers"
  | "setSearchParams"
  | "setShowCcField"
  | "previewAttachment"
  | "setPreviewAttachment"
  | "showDeclineModal"
  | "setShowDeclineModal"
  | "handleConfirmDecline"
  | "isDeclining"
  | "pendingApprovalVersion"
  | "setPendingApprovalVersion"
  | "handleConfirmApproval"
  | "approvingVersionId"
  | "pendingApprovalVersionWarning"
>;

/** Модалки подтверждений экрана: отправка, подпись, согласование, абзац, получатели. */
export const ComposeModals = ({
  showCancelSignConfirm,
  setShowCancelSignConfirm,
  handleConfirmCancelSignature,
  isCancellingSign,
  showSendConfirm,
  setShowSendConfirm,
  sendCorrespondence,
  paragraphDialogOpen,
  paragraphInitialFormat,
  paragraphLevelDisabled,
  applyParagraphFormat,
  closeParagraphDialog,
  showRecipientModal,
  setShowRecipientModal,
  availableUsers,
  to,
  setTo,
  cc,
  setCc,
  loadingUsers,
  setSearchParams,
  setShowCcField,
  previewAttachment,
  setPreviewAttachment,
  showDeclineModal,
  setShowDeclineModal,
  handleConfirmDecline,
  isDeclining,
  pendingApprovalVersion,
  setPendingApprovalVersion,
  handleConfirmApproval,
  approvingVersionId,
  pendingApprovalVersionWarning,
}: TProps) => {
  const previewFile = useAttachmentPreviewFile(previewAttachment);

  return (
    <>
      <CancelSignatureModal
        isOpen={showCancelSignConfirm}
        onClose={() => setShowCancelSignConfirm(false)}
        onConfirm={handleConfirmCancelSignature}
        isLoading={isCancellingSign}
      />

      <ConfirmationModal
        open={showSendConfirm}
        title="Отправка письма"
        message="Пожалуйста, перед отправкой внимательно проверьте тему письма, список получателей и прикрепленные файлы. Отменить отправку будет невозможно!"
        confirmText="Отправить"
        icon={<Send size={26} strokeWidth={2.2} />}
        iconBg="bg-th-accent-50 dark:bg-th-accent-500/10 text-th-accent-500"
        confirmBtnBg="bg-gradient-to-r from-th-accent-500 to-th-accent-600 hover:from-th-accent-600 hover:to-th-accent-700 shadow-th-accent-500/25"
        onConfirm={async () => {
          sendCorrespondence({});
          setShowSendConfirm(false);
        }}
        onCancel={() => setShowSendConfirm(false)}
      />

      <ParagraphSettingsModal
        open={paragraphDialogOpen}
        initial={paragraphInitialFormat}
        levelDisabled={paragraphLevelDisabled}
        onApply={applyParagraphFormat}
        onClose={closeParagraphDialog}
      />

      <RecipientSelectModal
        open={showRecipientModal}
        onClose={() => setShowRecipientModal(false)}
        availableUsers={availableUsers}
        initialTo={to}
        initialCc={cc}
        isLoading={loadingUsers}
        onSearchChange={(val) => setSearchParams({ query: val })}
        onSave={(nextTo, nextCc) => {
          setTo(nextTo);
          setCc(nextCc);
          if (nextCc.length > 0) {
            setShowCcField(true);
          }
          setShowRecipientModal(false);
        }}
      />
      <If is={!!previewAttachment}>
        <FilePreviewModal
          file={previewFile}
          onClose={() => setPreviewAttachment(null)}
          unavailableNotice={CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE}
        />
      </If>
      <DeclineReasonModal
        isOpen={showDeclineModal}
        onClose={() => setShowDeclineModal(false)}
        onConfirm={handleConfirmDecline}
        isLoading={isDeclining}
      />
      <ApprovalConfirmModal
        isOpen={Boolean(pendingApprovalVersion)}
        onClose={() => setPendingApprovalVersion(null)}
        onConfirm={handleConfirmApproval}
        isLoading={approvingVersionId !== null}
        versionNumber={pendingApprovalVersion?.versionNumber}
        approvalVersionWarning={pendingApprovalVersionWarning}
      />
    </>
  );
};
