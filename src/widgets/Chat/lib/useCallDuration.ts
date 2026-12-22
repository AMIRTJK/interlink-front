import { useEffect, useState } from "react";

/**
 * Секунды с начала звонка. Счётчик живёт в экране звонка, а не в общем состоянии
 * чата: там каждая секунда перерисовывала бы ленту и список бесед. Следующий
 * звонок начинается с нуля сам — экран монтируется заново.
 */
export const useCallDuration = () => {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  return seconds;
};
