import { useEffect, useRef, useState } from "react";
import { getPreviewFitScale } from "../../A4Editor/lib/previewScale";
import { ZOOM_STEPS } from "../../A4Editor/model";

const STEPS = ZOOM_STEPS.map((step) => Number(step) / 100);

/** Масштаб листа в окне: на узком экране — по ширине, дальше шагами редактора. */
export const usePreviewZoom = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  /** `null` — масштаб не меняли, он следует за шириной окна. */
  const [chosen, setChosen] = useState<number | null>(null);
  // Грубая оценка до замера, чтобы на телефоне лист не мелькнул в полный размер.
  const [width, setWidth] = useState(() => window.innerWidth);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const initial = Math.min(1, getPreviewFitScale(width));
  const scale = chosen ?? initial;
  const levels = [...new Set([...STEPS, initial])].sort((a, b) => a - b);
  const smaller = levels.findLast((level) => level < scale);
  const larger = levels.find((level) => level > scale);
  const choose = (level: number) => setChosen(level === initial ? null : level);

  return {
    scrollRef,
    scale,
    zoomOut: smaller === undefined ? undefined : () => choose(smaller),
    zoomIn: larger === undefined ? undefined : () => choose(larger),
  };
};
