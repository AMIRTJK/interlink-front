import { useCallback, useEffect, useRef } from "react";

const BLUR_CLOSE_DELAY_MS = 150;

/** Отложенное закрытие дропдауна по blur с отменой таймера при размонтировании. */
export const useBlurCloseTimer = (onClose: () => void) => {
  const timerRef = useRef<number | null>(null);

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const schedule = useCallback(() => {
    cancel();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onClose();
    }, BLUR_CLOSE_DELAY_MS);
  }, [cancel, onClose]);

  useEffect(() => cancel, [cancel]);

  return { schedule, cancel };
};
