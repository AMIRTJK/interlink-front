import { useEffect, useState } from "react";
import dayjs from "dayjs";

const TICK_MS = 60 * 1000;

/** Текущее время с обновлением раз в минуту — для линии «сейчас». */
export const useNow = () => {
  const [now, setNow] = useState(() => dayjs());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(dayjs()), TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  return now;
};
