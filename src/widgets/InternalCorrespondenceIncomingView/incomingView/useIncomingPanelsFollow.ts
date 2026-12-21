import { useEffect, type RefObject } from "react";

interface IParams {
  documentBody: string;
  isResolvingBody: boolean;
  panelsInToolbar: boolean;
  rootScrollRef: RefObject<HTMLDivElement | null>;
  stickyHeaderRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLDivElement | null>;
  panelsGroupRef: RefObject<HTMLDivElement | null>;
}

export function useIncomingPanelsFollow({
  documentBody,
  isResolvingBody,
  panelsInToolbar,
  rootScrollRef,
  stickyHeaderRef,
  canvasRef,
  panelsGroupRef,
}: IParams) {
  useEffect(() => {
    if (isResolvingBody) return;
    const scroller = rootScrollRef.current;
    const canvas = canvasRef.current;
    const group = panelsGroupRef.current;
    if (!scroller || !canvas || !group) return;

    const BOT_M = 24;
    const MIN_VISIBLE = 160;

    const update = () => {
      const TOP_M = (stickyHeaderRef.current?.offsetHeight ?? 0) + 12;
      const canvasTop =
        canvas.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top;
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
    if (stickyHeaderRef.current) canvasRO.observe(stickyHeaderRef.current);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      canvasRO.disconnect();
      group.style.transform = "";
    };
  }, [
    documentBody,
    isResolvingBody,
    panelsInToolbar,
    rootScrollRef,
    stickyHeaderRef,
    canvasRef,
    panelsGroupRef,
  ]);
}
