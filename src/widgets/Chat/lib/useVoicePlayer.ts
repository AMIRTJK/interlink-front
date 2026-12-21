import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@shared/lib";
import { chatUrls, fetchPrivateMedia } from "../api";
import { BAR_COUNT } from "./voiceWaveform";

/** Плеер голосового: ленивая загрузка приватного файла, длительность, прогресс, перемотка. */
export const useVoicePlayer = (attachmentId?: number, mimeType?: string) => {
  const [playing, setPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  // Длительность из самого файла: у записи с телефона она может отличаться от
  // присланной бэкендом, а webm от MediaRecorder её вовсе не содержит.
  const [mediaDuration, setMediaDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Снимает все слушатели элемента разом: после размонтирования они не должны
  // трогать состояние и показывать тосты.
  const listenersRef = useRef<AbortController | null>(null);
  const isUnmountedRef = useRef(false);

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      listenersRef.current?.abort();
      listenersRef.current = null;
      // object-URL живёт в общем кэше вложений — здесь только глушим звук.
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const attachAudio = useCallback((element: HTMLAudioElement) => {
    // Пока идёт замер длительности, позиция скачет к концу файла — прогресс в
    // это время не трогаем, иначе шкала дёргается на полную и обратно.
    let isProbing = false;
    listenersRef.current?.abort();
    const controller = new AbortController();
    listenersRef.current = controller;
    const { signal } = controller;

    const applyDuration = () => {
      if (!Number.isFinite(element.duration) || element.duration <= 0) return false;
      setMediaDuration(element.duration);
      if (isProbing) {
        isProbing = false;
        element.currentTime = 0;
      }
      return true;
    };

    element.addEventListener("loadedmetadata", () => {
      if (applyDuration()) return;
      // webm из MediaRecorder не содержит длительности в заголовке: браузер
      // отдаёт Infinity, пока не дочитает поток до конца. Перемотка в заведомо
      // недостижимую точку заставляет его досчитать реальное значение.
      isProbing = true;
      element.currentTime = 1e101;
    }, { signal });
    element.addEventListener("durationchange", applyDuration, { signal });

    element.addEventListener("timeupdate", () => {
      if (isProbing) return;
      const total =
        Number.isFinite(element.duration) && element.duration > 0
          ? element.duration
          : 0;
      setProgress(total > 0 ? (element.currentTime / total) * 100 : 0);
    }, { signal });
    element.addEventListener("ended", () => {
      setPlaying(false);
      setProgress(0);
      element.currentTime = 0;
    }, { signal });
    element.addEventListener("error", () => {
      setPlaying(false);
      toast.error("Не удалось воспроизвести голосовое сообщение");
    }, { signal });
  }, []);

  const handleToggle = useCallback(async () => {
    const existing = audioRef.current;

    if (existing) {
      if (existing.paused) {
        setPlaying(true);
        await existing.play().catch(() => setPlaying(false));
      } else {
        existing.pause();
        setPlaying(false);
      }
      return;
    }

    if (!attachmentId) {
      toast.error("Файл голосового сообщения недоступен");
      return;
    }

    // Файл тянем по первому нажатию: грузить все голосовые ленты сразу незачем.
    setIsLoading(true);
    const objectUrl = await fetchPrivateMedia(
      chatUrls.attachment(attachmentId, true),
      mimeType,
    );
    // Пока файл грузился, сообщение могло уйти с экрана — тогда не играем.
    if (isUnmountedRef.current) return;
    setIsLoading(false);

    if (!objectUrl) {
      toast.error("Не удалось загрузить голосовое сообщение");
      return;
    }

    const element = new Audio(objectUrl);
    attachAudio(element);
    audioRef.current = element;

    setPlaying(true);
    await element.play().catch(() => setPlaying(false));
  }, [attachmentId, mimeType, attachAudio]);

  const handleSeek = useCallback(
    (index: number) => {
      const element = audioRef.current;
      if (!element) return;
      const ratio = (index + 0.5) / BAR_COUNT;
      const total =
        Number.isFinite(element.duration) && element.duration > 0
          ? element.duration
          : 0;
      if (!total) return;
      element.currentTime = total * ratio;
      setProgress(ratio * 100);
    },
    [],
  );

  return {
    playing,
    isLoading,
    progress,
    mediaDuration,
    handleToggle,
    handleSeek,
  };
};
