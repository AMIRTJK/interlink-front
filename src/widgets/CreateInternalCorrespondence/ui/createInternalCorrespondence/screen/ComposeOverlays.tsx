import { EDITOR_BASE_FONT_SIZE } from "../../../lib/constants";
import {
  buildFallbackCertSerial,
  buildFallbackCertValidity,
  formatDSStampDate,
} from "../../../lib/utils";
import { MountOnOpen } from "../../MountOnOpen";
import { PreviewModal } from "../../lazyModals";
import { StampZoomOverlay } from "../StampZoomOverlay";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

type TProps = Pick<
  TComposeVm,
  | "showPreview"
  | "setShowPreview"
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
      <MountOnOpen open>
        <PreviewModal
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
          stampCertSerial={
            finalSigner?.certSerial ||
            buildFallbackCertSerial(finalSigner?.initials, finalSigner?.id)
          }
          stampSignedAt={formatDSStampDate(finalSigner?.signedAt)}
          stampValidUntil={
            finalSigner?.validUntil ||
            buildFallbackCertValidity(finalSigner?.signedAt)
          }
          attachments={attachments}
        />
      </MountOnOpen>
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
