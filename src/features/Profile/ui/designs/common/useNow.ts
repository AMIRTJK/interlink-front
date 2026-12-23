import { useEffect, useState } from "react";

const TICK_MS = 1000;

/** Текущее время с шагом в секунду. Вызывать в листовом компоненте часов. */
export const useNow = (): Date => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  return now;
};
