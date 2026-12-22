import { MountOnOpen } from "../../MountOnOpen";
import { OriginalLetterModal } from "../../lazyModals";
import { RelatedDocsAccordion } from "../../RelatedDocsBlock";
import { ScreenActionsBar } from "../ScreenActionsBar";
import { padPagesForStamp } from "../compose/padPagesForStamp";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

type TProps = { onBack: () => void } & Pick<
  TComposeVm,
  | "id"
  | "initialData"
  | "getPreviewStamp"
  | "getEditorPages"
  | "setPreviewPages"
  | "setPreviewStamp"
  | "setShowPreview"
  | "handlePrint"
  | "setShowDetails"
  | "panelMode"
  | "panelSource"
  | "panelSourceBody"
  | "showOriginalLetter"
  | "setShowOriginalLetter"
  | "onSaveClick"
  | "handleDeclineClick"
  | "setShowCancelSignConfirm"
  | "setShowSendConfirm"
  | "to"
  | "subject"
  | "isSaving"
  | "isOldVersionSelected"
  | "isSigned"
  | "isAlreadySent"
  | "isSending"
  | "canDecline"
  | "canEditDocument"
  | "canSendDocument"
  | "canCancelSignature"
  | "isActiveSignatureSigned"
  | "relatedDocs"
>;

/** Панель действий экрана, модалка исходного письма и связанные документы. */
export const ComposeTopBar = ({
  onBack,
  id,
  initialData,
  getPreviewStamp,
  getEditorPages,
  setPreviewPages,
  setPreviewStamp,
  setShowPreview,
  handlePrint,
  setShowDetails,
  panelMode,
  panelSource,
  panelSourceBody,
  showOriginalLetter,
  setShowOriginalLetter,
  onSaveClick,
  handleDeclineClick,
  setShowCancelSignConfirm,
  setShowSendConfirm,
  to,
  subject,
  isSaving,
  isOldVersionSelected,
  isSigned,
  isAlreadySent,
  isSending,
  canDecline,
  canEditDocument,
  canSendDocument,
  canCancelSignature,
  isActiveSignatureSigned,
  relatedDocs,
}: TProps) => (
  <>
    <ScreenActionsBar
      onBack={onBack}
      onPreview={() => {
        const stamp = getPreviewStamp();
        setPreviewPages(padPagesForStamp(getEditorPages(), stamp));
        setPreviewStamp(stamp);
        setShowPreview(true);
      }}
      onPrint={handlePrint}
      onOpenDetails={() => setShowDetails(true)}
      onOpenOriginal={
        panelMode && panelSource ? () => setShowOriginalLetter(true) : undefined
      }
      onSaveClick={onSaveClick}
      onDecline={handleDeclineClick}
      onCancelSign={() => setShowCancelSignConfirm(true)}
      onSend={() => {
        if (!to.length || !subject.trim() || isSending || isAlreadySent)
          return;
        setShowSendConfirm(true);
      }}
      to={to}
      subject={subject}
      isSaving={isSaving}
      isOldVersionSelected={isOldVersionSelected}
      isSigned={isSigned}
      isAlreadySent={isAlreadySent}
      isSending={isSending}
      canDecline={canDecline}
      canSave={canEditDocument}
      canSend={canSendDocument}
      canCancelSign={canCancelSignature}
      allSignaturesSigned={isActiveSignatureSigned}
      hasDocId={!!id}
    />

    {panelMode && panelSource && (
      <MountOnOpen open={showOriginalLetter}>
        <OriginalLetterModal
          open={showOriginalLetter}
          onClose={() => setShowOriginalLetter(false)}
          mode={panelMode}
          sender={
            panelSource.senderName || panelSource.creator?.full_name || "—"
          }
          date={panelSource.date || "—"}
          priority={panelSource.priority}
          inboundNumber={panelSource.inboundNumber || "—"}
          subject={panelSource.subject || ""}
          body={panelSourceBody}
          sourceId={panelSource.id}
        />
      </MountOnOpen>
    )}

    <RelatedDocsAccordion
      relatedDocuments={relatedDocs}
      currentDoc={{
        id: id || initialData?.item?.id,
        kind: "outgoing",
        date: initialData?.item?.doc_date || initialData?.item?.created_at,
        reg_number: initialData?.item?.reg_number,
        subject: subject || initialData?.item?.subject,
      }}
    />
  </>
);
