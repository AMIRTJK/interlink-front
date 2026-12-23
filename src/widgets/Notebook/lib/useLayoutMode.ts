import { useLayoutEffect, useState } from "react";
import { LAYOUT_BREAKPOINTS, type TLayoutMode } from "../model";

const getMode = (width: number): TLayoutMode => {
  if (width >= LAYOUT_BREAKPOINTS.wide) return "wide";
  return width >= LAYOUT_BREAKPOINTS.medium ? "medium" : "narrow";
};

/** Раскладка по ширине самого листа. Наблюдатель срабатывает до первой отрисовки. */
export const useLayoutMode = (element: HTMLElement): TLayoutMode => {
  const [mode, setMode] = useState<TLayoutMode>("wide");

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setMode(getMode(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return mode;
};
