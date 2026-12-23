import { useEffect, useState } from "react";

const MINUTE_MS = 60_000;

/** Текущее время с точностью до минуты: «Сегодня» само станет «Вчера» после полуночи. */
export const useNow = (): number => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), MINUTE_MS);
    return () => window.clearInterval(timer);
  }, []);

  return now;
};
