import { EDITOR_BASE_FONT_SIZE } from "../../../lib/constants";
import { PreviewModal } from "../../PreviewModal";
import { StampZoomOverlay } from "../StampZoomOverlay";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

type TProps = Pick<
  TComposeVm,
  | "showPreview"
  | "setShowPreview"
  | "subject"
  | "editorContent"
  | "previewPages"
  | "previewStamp"
  | "orientation"
  | "stampVisible"
  | "finalSigner"
  | "stampPos"
  | "stampSize"
  | "attachments"
  | "zoomedStampSrc"
  | "setZoomedStampSrc"
>;

/** Предпросмотр письма и зум вшитого штампа ЭЦП поверх экрана. */
export const ComposeOverlays = ({
  showPreview,
  setShowPreview,
  subject,
  editorContent,
  previewPages,
  previewStamp,
  orientation,
  stampVisible,
  finalSigner,
  stampPos,
  stampSize,
  attachments,
  zoomedStampSrc,
  setZoomedStampSrc,
}: TProps) => (
  <>
    {showPreview && (
      <PreviewModal
        subject={subject}
        editorHtml={editorContent}
        pages={previewPages}
        stamp={previewStamp}
        orientation={orientation}
        fontSize={EDITOR_BASE_FONT_SIZE}
        onClose={() => setShowPreview(false)}
        stampVisible={stampVisible && !!finalSigner?.dsApplied}
        stampPos={stampPos}
        stampSize={stampSize}
        stampSignerName={finalSigner?.name || "Неизвестно"}
        stampCertSerial={`SN-2026-${finalSigner?.initials}-84201`}
        stampSignedAt="03.02.2026"
        stampValidUntil="аз 20.03.2025 то 20.03.2026"
        attachments={attachments}
      />
    )}

    {/* Просмотр вшитого штампа ЭЦП в полном размере (после подписания). Портал
        в body — чтобы fixed-оверлей не смещался transform'ами предков.
        Закрытие — по фону, крестику или Escape. */}
    <StampZoomOverlay
      src={zoomedStampSrc}
      onClose={() => setZoomedStampSrc(null)}
    />
  </>
);
