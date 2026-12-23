import { useEffect, useState, type RefObject } from "react";

const MAX_SLOTS = 4;
// Поля капсулы (p-2.5), строка погоды сверху и крупное число снизу вместе с отступами.
const CELL_CHROME_PX = 76;
const SLOT_HEIGHT_PX = 20;

/** Сколько строк (события плюс «ещё N») помещается в капсулу месяца без обрезки. */
export const useMonthEventSlots = (gridRef: RefObject<HTMLElement | null>, rowCount: number) => {
  const [slots, setSlots] = useState(MAX_SLOTS);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const measure = () => {
      const gap = parseFloat(getComputedStyle(grid).rowGap) || 0;
      const cellHeight = (grid.clientHeight - gap * (rowCount - 1)) / rowCount;
      const next = Math.floor((cellHeight - CELL_CHROME_PX) / SLOT_HEIGHT_PX);
      setSlots(Math.min(Math.max(next, 1), MAX_SLOTS));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [gridRef, rowCount]);

  return slots;
};
