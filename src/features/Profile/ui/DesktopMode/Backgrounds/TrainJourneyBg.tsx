import { memo, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/prefersReducedMotion";
import { SESSION_LOCK_ROOT_ATTR } from "../lockModel";
import { pickVideoSource } from "../train/lib/pickVideoSource";
import { START_TIME } from "../train/model";
import type { ITrainSound } from "../train";
import plateSrc from "../assets/train-plate.webp";
import posterSrc from "../assets/train-poster.webp";

const COVER_CLASS = "absolute inset-0 block w-full h-full object-cover";

interface IProps {
  isSoundOn: boolean;
  /** Звук не запустился: владелец экрана возвращает кнопку в «выключено». Ссылка должна быть постоянной. */
  onSoundFail: () => void;
}

/**
 * Купе и вид из окна — готовое видео, предметы на столике и диванах — живой слой WebGL поверх него.
 * Пока слой не готов, экран закрывает постер с теми же предметами: стол не выглядит пустым ни на миг.
 * Предметы не ждут видео: до его загрузки, при ошибке и при отключённой анимации они лежат на неподвижном кадре салона.
 */
export const TrainJourneyBg = memo(({ isSoundOn, onSoundFail }: IProps) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const soundRef = useRef<ITrainSound | null>(null);
  const isSoundOnRef = useRef(isSoundOn);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    isSoundOnRef.current = isSoundOn;
    soundRef.current?.setEnabled(isSoundOn);
  }, [isSoundOn]);

  useEffect(() => {
    const host = hostRef.current;
    const video = videoRef.current;
    const root = host?.closest<HTMLElement>(`[${SESSION_LOCK_ROOT_ATTR}]`);
    if (!host || !video || !root) return;

    const abort = new AbortController();
    const { signal } = abort;
    let stopStage: () => void = () => undefined;

    const startVideo = async () => {
      const source = await pickVideoSource();
      if (signal.aborted) return;
      video.src = source;
      video.currentTime = START_TIME;
      await video.play();
    };

    const startLive = async () => {
      const { startStage, createTrainSound } = await import("../train");
      if (signal.aborted) return;
      const sound = createTrainSound({ video, onFail: onSoundFail });
      soundRef.current = sound;
      // Кнопку могли нажать, пока модуль ещё грузился.
      sound.setEnabled(isSoundOnRef.current);
      const stop = await startStage({ host, video, root, signal, onReady: () => setIsLive(true), onImpact: sound.hit });
      if (signal.aborted) stop();
      else stopStage = stop;
    };

    if (!prefersReducedMotion()) {
      startVideo().catch((error: unknown) => {
        if (!signal.aborted) console.error("Не запустилось видео сцены «Поезд»", error);
      });
    }
    startLive().catch((error: unknown) => {
      if (signal.aborted) return;
      console.error("Не запустился живой слой сцены «Поезд»", error);
      // Без живого слоя столик пуст, поэтому постер уходит, только если под ним действительно едет поезд.
      if (video.paused) video.addEventListener("playing", () => setIsLive(true), { once: true, signal });
      else setIsLive(true);
    });

    return () => {
      abort.abort();
      stopStage();
      soundRef.current?.dispose();
      soundRef.current = null;
      // Без сброса источника браузер держит декодер и докачивает файл уже после ухода со сцены.
      video.removeAttribute("src");
      video.load();
    };
  }, [onSoundFail]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <video
        ref={videoRef}
        className={COVER_CLASS}
        poster={plateSrc}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div ref={hostRef} className="absolute inset-0" />
      <img
        src={posterSrc}
        alt=""
        aria-hidden="true"
        decoding="async"
        className={`${COVER_CLASS} pointer-events-none transition-opacity duration-700 ${isLive ? "opacity-0" : "opacity-100"}`}
      />
    </div>
  );
});
TrainJourneyBg.displayName = "TrainJourneyBg";
