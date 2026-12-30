export type TCameraMode = "stream" | "capture";

export const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: "environment" },
    width: { ideal: 1920 },
    height: { ideal: 1080 },
  },
};

export const CAMERA_LOST_TEXT = "Камера отключилась. Проверьте подключение и попробуйте снова.";
export const SHOT_FAILED_TEXT = "Не удалось сделать снимок. Попробуйте ещё раз.";

/**
 * Способ съёмки. `mediaDevices` браузер даёт только по https и на localhost, а портал
 * открывают и по http: там телефон снимает через поле выбора файла, а у компьютера
 * такое поле откроет обычный выбор файла, поэтому способа нет.
 */
export const getCameraMode = (): TCameraMode | null => {
  if (typeof navigator.mediaDevices?.getUserMedia === "function") return "stream";
  return window.matchMedia("(hover: none) and (pointer: coarse)").matches ? "capture" : null;
};

export const getCameraErrorText = (error: unknown): string => {
  const name = error instanceof DOMException ? error.name : "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Доступ к камере запрещён. Разрешите его в настройках сайта в браузере и попробуйте снова.";
    case "NotFoundError":
    case "OverconstrainedError":
      return "Камера не найдена. Подключите её или загрузите готовый файл.";
    case "NotReadableError":
    case "AbortError":
      return "Камера занята другой программой. Закройте её и попробуйте снова.";
    default:
      return "Не удалось включить камеру. Попробуйте снова или загрузите готовый файл.";
  }
};
