import { useState } from "react";
import { CameraOff } from "lucide-react";
import {
  OVERLAY_BODY_CLASS,
  OVERLAY_FOOTER_CLASS,
  OverlayDialog,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../overlay";
import { SIDE_LABEL, type TSide } from "../passportUploadStepModel";
import { CameraView } from "./CameraView";
import { ShotPreview } from "./ShotPreview";

interface IProps {
  side: TSide;
  onUse: (file: File) => void;
  onClose: () => void;
}

export const CameraDialog = ({ side, onUse, onClose }: IProps) => {
  const [shot, setShot] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const renderStep = () => {
    if (error) {
      return (
        <>
          <div
            role="alert"
            className={`${OVERLAY_BODY_CLASS} flex flex-col items-center gap-3 text-center text-sm text-gray-600 dark:text-slate-300`}
          >
            <CameraOff size={28} className="text-gray-400 dark:text-slate-500" aria-hidden />
            {error}
          </div>
          <div className={OVERLAY_FOOTER_CLASS}>
            <button type="button" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
              Закрыть
            </button>
            <button type="button" onClick={() => setError(null)} className={PRIMARY_BUTTON_CLASS}>
              Попробовать снова
            </button>
          </div>
        </>
      );
    }
    if (shot) {
      return (
        <>
          <div className={OVERLAY_BODY_CLASS}>
            <ShotPreview file={shot} />
          </div>
          <div className={OVERLAY_FOOTER_CLASS}>
            <button type="button" onClick={() => setShot(null)} className={SECONDARY_BUTTON_CLASS}>
              Переснять
            </button>
            <button type="button" onClick={() => onUse(shot)} className={PRIMARY_BUTTON_CLASS}>
              Использовать
            </button>
          </div>
        </>
      );
    }
    return (
      <CameraView
        fileName={`passport-${side}.jpg`}
        onShot={setShot}
        onFail={setError}
        onCancel={onClose}
      />
    );
  };

  return (
    <OverlayDialog title={`Снимок паспорта · ${SIDE_LABEL[side]}`} onClose={onClose}>
      {renderStep()}
    </OverlayDialog>
  );
};
