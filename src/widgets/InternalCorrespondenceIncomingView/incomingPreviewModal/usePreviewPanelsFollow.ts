import { useEffect, type RefObject } from "react";

interface IRefs {
  scrollRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLDivElement | null>;
  panelsGroupRef: RefObject<HTMLDivElement | null>;
}

export function usePreviewPanelsFollow(
  html: string | null | undefined,
  zoom: number,
  { scrollRef, canvasRef, panelsGroupRef }: IRefs
) {
  useEffect(() => {
    const scroller = scrollRef.current;
    const canvas = canvasRef.current;
    const group = panelsGroupRef.current;
    if (!scroller || !canvas || !group) return;

    const TOP_M = 12;
    const BOT_M = 24;
    const MIN_VISIBLE = 160;

    const update = () => {
      const canvasTop =
        canvas.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      let shift = Math.max(0, TOP_M - canvasTop);
      shift = Math.min(shift, Math.max(0, canvas.offsetHeight - MIN_VISIBLE));
      // Высота — от закреплённой позиции группы (TOP_M), а не от текущей:
      // иначе панель растёт при прокрутке вниз и сжимается при прокрутке вверх.
      const availH = Math.max(200, scroller.clientHeight - TOP_M - BOT_M);
      group.style.setProperty("--icc-panel-max-h", `${availH}px`);
      group.style.transform = shift > 0 ? `translateY(${shift}px)` : "";
    };

    update();
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const canvasRO = new ResizeObserver(update);
    canvasRO.observe(canvas);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      canvasRO.disconnect();
      group.style.transform = "";
    };
  }, [html, zoom, scrollRef, canvasRef, panelsGroupRef]);
}
