import { useCallback, useEffect, useState, type RefObject } from "react";
import { collectHeadings } from "./collect";

interface IProps {
  editorRef: RefObject<HTMLDivElement | null>;
  scrollerRef: RefObject<HTMLDivElement | null>;
  headerRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLDivElement | null>;
  editorContent: string;
  pageCount: number;
  pageStride: number;
}

export const useNavigationScroll = ({
  editorRef,
  scrollerRef,
  headerRef,
  canvasRef,
  editorContent,
  pageCount,
  pageStride,
}: IProps) => {
  const [activeHeading, setActiveHeading] = useState(-1);
  const [currentPage, setCurrentPage] = useState(0);

  // ===== Переходы по документу =====
  const scrollToViewportTop = useCallback(
    (rectTop: number) => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const headerH = headerRef.current?.offsetHeight ?? 0;
      const delta = rectTop - scroller.getBoundingClientRect().top;
      scroller.scrollTo({
        top: Math.max(0, scroller.scrollTop + delta - headerH - 24),
        behavior: "smooth",
      });
    },
    [scrollerRef, headerRef],
  );

  // Позицию берём из живого DOM в момент клика: между построением списка и
  // кликом мог пройти пересчёт страниц, и сохранённые узлы уже не те.
  const goToHeading = useCallback(
    (index: number) => {
      const entry = collectHeadings(editorRef.current)[index];
      if (!entry) return;
      scrollToViewportTop(entry.el.getBoundingClientRect().top);
      setActiveHeading(index);
    },
    [editorRef, scrollToViewportTop],
  );

  const goToPage = useCallback(
    (index: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      scrollToViewportTop(
        canvas.getBoundingClientRect().top + index * pageStride,
      );
      setCurrentPage(index);
    },
    [canvasRef, pageStride, scrollToViewportTop],
  );

  // Текущий заголовок и текущая страница — подсвечиваем то, что сейчас на
  // экране, как это делает Word при прокрутке документа.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const canvas = canvasRef.current;
    if (!scroller || !canvas) return;
    const update = () => {
      const headerH = headerRef.current?.offsetHeight ?? 0;
      const anchor =
        scroller.getBoundingClientRect().top + headerH + 32;
      const canvasTop = canvas.getBoundingClientRect().top;
      setCurrentPage(
        Math.min(
          pageCount - 1,
          Math.max(0, Math.floor((anchor - canvasTop) / pageStride)),
        ),
      );
      const entries = collectHeadings(editorRef.current);
      let active = -1;
      entries.forEach((entry, i) => {
        if (entry.el.getBoundingClientRect().top <= anchor) active = i;
      });
      setActiveHeading(active);
    };
    // Замеры — раз за кадр: и прокрутка, и набор текста вызывают их чаще, а
    // чтение раскладки сразу после правки заставляет браузер считать её заново.
    let raf = 0;
    const scheduleUpdate = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };
    scheduleUpdate();
    scroller.addEventListener("scroll", scheduleUpdate, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      scroller.removeEventListener("scroll", scheduleUpdate);
    };
  }, [scrollerRef, canvasRef, headerRef, editorRef, pageCount, pageStride, editorContent]);

  return { activeHeading, currentPage, scrollToViewportTop, goToHeading, goToPage };
};
