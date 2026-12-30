import { useEffect, useRef, useState, type RefObject } from "react";
import { MAX_SCALE, MIN_SCALE, PAGE_WIDTH, type TZoom } from "../model";

/** Масштаб показа листа; пока его не выбрали, узкий экран сам берёт «По ширине». */
export const useZoom = (viewScaleRef: RefObject<number>) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useState<TZoom | null>(null);
  const [width, setWidth] = useState(PAGE_WIDTH);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  const zoom = chosen ?? (width < PAGE_WIDTH ? "fit" : "100");
  const scale =
    zoom === "fit"
      ? Math.min(MAX_SCALE, Math.max(MIN_SCALE, width / PAGE_WIDTH))
      : Number(zoom) / 100;

  useEffect(() => {
    viewScaleRef.current = scale;
  }, [scale, viewScaleRef]);

  return { viewportRef, zoom, setZoom: setChosen, scale };
};
