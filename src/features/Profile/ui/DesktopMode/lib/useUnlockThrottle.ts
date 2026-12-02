import { useCallback, useEffect, useState } from "react";
import type { TUnlockResult } from "../lockModel";
import { getSecondsLeft } from "./unlockFailure";

const TICK_MS = 500;

/**
 * Обратный отсчёт после 429. Живёт у экрана, а не у формы: форма прячется и
 * монтируется заново, и отсчёт в ней терялся бы.
 */
export const useUnlockThrottle = (
  unlock: (password: string) => Promise<TUnlockResult>,
) => {
  const [deadline, setDeadline] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!deadline) return;
    const timer = window.setInterval(() => {
      const left = getSecondsLeft(deadline, Date.now());
      setSecondsLeft(left);
      if (left === 0) setDeadline(0);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [deadline]);

  const attemptUnlock = useCallback(
    async (password: string) => {
      const result = await unlock(password);
      if (result.status === "throttled") {
        setDeadline(Date.now() + result.retryAfter * 1000);
        setSecondsLeft(result.retryAfter);
      }
      return result;
    },
    [unlock],
  );

  return { secondsLeft, attemptUnlock };
};
