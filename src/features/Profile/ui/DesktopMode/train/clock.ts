import { wrapTime } from "./lib/float";
import { FILE_OFFSET, PLATE_TIME } from "./model";

/**
 * Время цикла по реально показанному кадру видео.
 * requestVideoFrameCallback сообщает его точно; между кадрами время досчитываем сами, чтобы предметы не дёргались.
 * Пока видео не загрузилось (или не загрузится вовсе), время стоит на неподвижном кадре салона.
 * В конце файла браузер перематывает на начало, и на несколько кадров данных нет: время просто ждёт на месте.
 * Любой скачок времени предметы приняли бы за перемотку и вернулись бы на исходные места.
 */
export const createClock = (video: HTMLVideoElement) => {
  let media: number | null = null, shown = 0, handle = 0, held: number = PLATE_TIME;
  const hasCallback = "requestVideoFrameCallback" in video;
  const onFrame = (_now: number, info: VideoFrameCallbackMetadata) => {
    media = info.mediaTime;
    shown = info.expectedDisplayTime;
    handle = video.requestVideoFrameCallback(onFrame);
  };
  if (hasCallback) handle = video.requestVideoFrameCallback(onFrame);
  const read = () => {
    // До первого показанного кадра его время неизвестно, верим положению самого видео.
    if (media === null || video.paused) return video.currentTime;
    return media + Math.min(Math.max((performance.now() - shown) / 1000, 0), 0.1);
  };
  return {
    now: () => {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) held = wrapTime(read() + FILE_OFFSET);
      return held;
    },
    dispose: () => { if (hasCallback) video.cancelVideoFrameCallback(handle); },
  };
};
