import { useLayoutEffect, useRef, useState } from "react";

/**
 * Сколько вычесть из 100dvh, чтобы элемент заполнил экран до низа. Верх меряем:
 * высота шапки и вкладок зависит от режима раскладки. У календаря такой же хук,
 * но виджеты друг друга не импортируют.
 */
export const useFillHeight = <T extends HTMLElement>(bottomReservePx: number) => {
  const ref = useRef<T>(null);
  const [offset, setOffset] = useState<number | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const top = element.getBoundingClientRect().top + window.scrollY;
      const next = Math.ceil(top + bottomReservePx);
      setOffset((prev) => (prev === next ? prev : next));
    };

    measure();
    // Шапка и вкладки над листом догружаются позже и сдвигают его вниз.
    const observer = new ResizeObserver(measure);
    for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
      observer.observe(node);
    }
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [bottomReservePx]);

  return { ref, offset };
};
