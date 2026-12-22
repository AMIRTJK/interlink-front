import { useEffect, useState } from "react";

/** С запасом закрывает первый экран и списком, и карточками. */
const FIRST_SCREEN_COUNT = 24;
const STEP = 19;

/**
 * Сколько строк рисовать сейчас: сначала первый экран, затем порциями
 * остальные. Не useDeferredValue: фоновый рендер React на загруженном
 * компьютере голодает, и конец списка появлялся через десять секунд.
 */
export const useProgressiveCount = (total: number) => {
  const [count, setCount] = useState(FIRST_SCREEN_COUNT);

  useEffect(() => {
    if (count >= total) return;
    const timer = setTimeout(() => setCount(count + STEP), 0);
    return () => clearTimeout(timer);
  }, [count, total]);

  return count;
};
