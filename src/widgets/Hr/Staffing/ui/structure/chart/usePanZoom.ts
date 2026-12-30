import { useEffect, useRef, useState, type PointerEvent } from "react";
import { fitView, revealNode, zoomAt, MIN_ZOOM, START_MIN_ZOOM, type IChartView } from "./chartView";
import type { IChartLayout } from "./layout";

const DRAG_THRESHOLD = 5;

interface IPoint {
  x: number;
  y: number;
}

const getPinch = ([a, b]: IPoint[]) =>
  a && b
    ? { distance: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
    : null;

export const usePanZoom = (layout: IChartLayout, selectedId: string) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ layout, selectedId });
  const pointers = useRef(new Map<number, IPoint>());
  const origin = useRef({ x: 0, y: 0, hasMoved: false });
  const [view, setView] = useState<IChartView>({ x: 0, y: 0, k: 1, isSmooth: false });
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    latest.current = { layout, selectedId };
  }, [layout, selectedId]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let width = 0;
    const observer = new ResizeObserver(() => {
      const size = { width: el.clientWidth, height: el.clientHeight };
      const isFirst = width === 0;
      const shift = (size.width - width) / 2;
      const { layout: currentLayout, selectedId: id } = latest.current;
      setViewport(size);
      setView((current) =>
        isFirst
          ? {
              // Карточка, открытая по ссылке, должна быть видна сразу.
              ...revealNode(fitView(currentLayout, size, START_MIN_ZOOM, false), currentLayout, size, id),
              isSmooth: false,
            }
          : revealNode({ ...current, x: current.x + shift, isSmooth: false }, currentLayout, size, id),
      );
      width = size.width;
    });
    observer.observe(el);
    // onWheel в React пассивный: без своего обработчика вместе со схемой крутится страница.
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const lineHeight = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1;
      const factor = Math.exp(-event.deltaY * lineHeight * 0.0015);
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      setView((current) => zoomAt(current, point, current.k * factor, false));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  const zoomTo = (getZoom: (k: number) => number, isSmooth: boolean) =>
    setView((current) =>
      zoomAt(
        current,
        { x: viewport.width / 2, y: viewport.height / 2 },
        getZoom(current.k),
        isSmooth,
      ),
    );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    origin.current = {
      x: event.clientX,
      y: event.clientY,
      hasMoved: pointers.current.size > 1,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const next = { x: event.clientX, y: event.clientY };

    if (pointers.current.size > 1) {
      const before = getPinch([...pointers.current.values()]);
      pointers.current.set(event.pointerId, next);
      const after = getPinch([...pointers.current.values()]);
      if (!before?.distance || !after) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const point = { x: after.x - rect.left, y: after.y - rect.top };
      setView((current) =>
        zoomAt(
          { ...current, x: current.x + after.x - before.x, y: current.y + after.y - before.y },
          point,
          current.k * (after.distance / before.distance),
          false,
        ),
      );
      return;
    }

    if (!origin.current.hasMoved) {
      const distance = Math.hypot(next.x - origin.current.x, next.y - origin.current.y);
      if (distance < DRAG_THRESHOLD) return;
      origin.current.hasMoved = true;
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    pointers.current.set(event.pointerId, next);
    setView((current) => ({
      ...current,
      x: current.x + next.x - previous.x,
      y: current.y + next.y - previous.y,
      isSmooth: false,
    }));
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size === 0) setIsDragging(false);
  };

  return {
    containerRef,
    view,
    viewport,
    isDragging,
    zoomTo,
    fit: () => setView(fitView(layout, viewport, MIN_ZOOM, true)),
    reveal: (id: string) =>
      setView((current) => revealNode(current, layout, viewport, id)),
    /** Ставит точку схемы в центр окна. */
    centerOn: (x: number, y: number) =>
      setView((current) => ({
        ...current,
        x: viewport.width / 2 - x * current.k,
        y: viewport.height / 2 - y * current.k,
        isSmooth: false,
      })),
    panHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
      // Отпускание после перетаскивания не должно открывать карточку.
      onClickCapture: (event: { stopPropagation: () => void; preventDefault: () => void }) => {
        if (!origin.current.hasMoved) return;
        origin.current.hasMoved = false;
        event.stopPropagation();
        event.preventDefault();
      },
    },
  };
};
