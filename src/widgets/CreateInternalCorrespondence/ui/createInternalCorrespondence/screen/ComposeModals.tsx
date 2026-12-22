import { Send } from "lucide-react";

import { If } from "@shared/ui";

import {
  CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE,
  useAttachmentPreviewFile,
} from "../../../lib/utils";
import { ConfirmationModal } from "../../ConfirmationModal";
import { MountOnOpen } from "../../MountOnOpen";
import {
  ApprovalConfirmModal,
  CancelSignatureModal,
  DeclineReasonModal,
  FilePreviewModal,
  ParagraphSettingsModal,
  RecipientSelectModal,
} from "../../lazyModals";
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
      <MountOnOpen open={showCancelSignConfirm}>
        <CancelSignatureModal
          isOpen={showCancelSignConfirm}
          onClose={() => setShowCancelSignConfirm(false)}
          onConfirm={handleConfirmCancelSignature}
          isLoading={isCancellingSign}
        />
      </MountOnOpen>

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

      <MountOnOpen open={paragraphDialogOpen}>
        <ParagraphSettingsModal
          open={paragraphDialogOpen}
          initial={paragraphInitialFormat}
          levelDisabled={paragraphLevelDisabled}
          onApply={applyParagraphFormat}
          onClose={closeParagraphDialog}
        />
      </MountOnOpen>

      <MountOnOpen open={showRecipientModal}>
        <RecipientSelectModal
          open={showRecipientModal}
          onClose={() => setShowRecipientModal(false)}
          availableUsers={availableUsers}
          initialTo={to}
          initialCc={cc}
          isLoading={loadingUsers}
          // Прежний объект при том же запросе: новый перерисовал бы редактор,
          // а он — таймер поиска в окне, и так по кругу каждые 300 мс.
          onSearchChange={(val) =>
            setSearchParams((prev) =>
              prev.query === val ? prev : { query: val },
            )
          }
          onSave={(nextTo, nextCc) => {
            setTo(nextTo);
            setCc(nextCc);
            if (nextCc.length > 0) {
              setShowCcField(true);
            }
            setShowRecipientModal(false);
          }}
        />
      </MountOnOpen>
      <If is={!!previewAttachment}>
        <MountOnOpen open>
          <FilePreviewModal
            file={previewFile}
            onClose={() => setPreviewAttachment(null)}
            unavailableNotice={CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE}
          />
        </MountOnOpen>
      </If>
      <MountOnOpen open={showDeclineModal}>
        <DeclineReasonModal
          isOpen={showDeclineModal}
          onClose={() => setShowDeclineModal(false)}
          onConfirm={handleConfirmDecline}
          isLoading={isDeclining}
        />
      </MountOnOpen>
      <MountOnOpen open={Boolean(pendingApprovalVersion)}>
        <ApprovalConfirmModal
          isOpen={Boolean(pendingApprovalVersion)}
          onClose={() => setPendingApprovalVersion(null)}
          onConfirm={handleConfirmApproval}
          isLoading={approvingVersionId !== null}
          versionNumber={pendingApprovalVersion?.versionNumber}
          approvalVersionWarning={pendingApprovalVersionWarning}
        />
      </MountOnOpen>
    </>
  );
};
