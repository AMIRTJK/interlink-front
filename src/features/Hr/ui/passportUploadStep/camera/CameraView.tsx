import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { If } from "@shared/ui";
import {
  OVERLAY_BODY_CLASS,
  OVERLAY_FOOTER_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from "../../overlay";
import {
  CAMERA_CONSTRAINTS,
  CAMERA_LOST_TEXT,
  SHOT_FAILED_TEXT,
  getCameraErrorText,
} from "./cameraModel";

const JPEG_QUALITY = 0.92;

interface IProps {
  fileName: string;
  onShot: (file: File) => void;
  /** Должен быть стабильным: смена ссылки перезапускает камеру. */
  onFail: (message: string) => void;
  onCancel: () => void;
}

/** Живая картинка с камеры. Камера включена, только пока компонент на экране. */
export const CameraView = ({ fileName, onShot, onFail, onCancel }: IProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isActive = true;
    let stream: MediaStream | null = null;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());

    navigator.mediaDevices
      .getUserMedia(CAMERA_CONSTRAINTS)
      .then((opened) => {
        stream = opened;
        // Окно закрыли, пока браузер спрашивал разрешение.
        if (!isActive) {
          stop();
          return;
        }
        opened.getVideoTracks().forEach((track) => {
          track.addEventListener("ended", () => onFail(CAMERA_LOST_TEXT));
        });
        if (videoRef.current) videoRef.current.srcObject = opened;
      })
      .catch((error: unknown) => {
        if (isActive) onFail(getCameraErrorText(error));
      });

    return () => {
      isActive = false;
      stop();
    };
  }, [onFail]);

  const handleShot = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) onShot(new File([blob], fileName, { type: "image/jpeg" }));
        else onFail(SHOT_FAILED_TEXT);
      },
      "image/jpeg",
      JPEG_QUALITY,
    );
  };

  return (
    <>
      <div className={OVERLAY_BODY_CLASS}>
        <div className="relative aspect-[4/3] max-h-[60dvh] w-full overflow-hidden rounded-xl bg-th-deep">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            onLoadedData={() => setIsReady(true)}
            aria-label="Изображение с камеры"
            className="h-full w-full object-contain"
          />
          <If is={!isReady}>
            <p
              role="status"
              className="absolute inset-0 flex items-center justify-center gap-2 px-4 text-center text-sm text-slate-300"
            >
              <Loader2 size={16} className="shrink-0 motion-safe:animate-spin" aria-hidden />
              Включаем камеру. Если браузер спросит доступ, разрешите его.
            </p>
          </If>
        </div>
        <p className="mt-3 text-center text-xs text-gray-500 dark:text-slate-400">
          Весь документ должен быть в кадре, текст — чётким, без бликов и пальцев.
        </p>
      </div>
      <div className={OVERLAY_FOOTER_CLASS}>
        <button type="button" onClick={onCancel} className={SECONDARY_BUTTON_CLASS}>
          Отмена
        </button>
        <button
          type="button"
          onClick={handleShot}
          disabled={!isReady}
          className={PRIMARY_BUTTON_CLASS}
        >
          Сделать снимок
        </button>
      </div>
    </>
  );
};
