import { useEffect, useState, type RefObject } from "react";

// Запас в пару экранов: страница успевает отрисоваться до появления в кадре.
const PRELOAD_MARGIN = "1200px 0px";

// rootMargin действует только на root, поэтому при собственной прокрутке
// контейнера root должен быть именно он, а не окно.
const findScrollParent = (element: HTMLElement): HTMLElement | null => {
  let parent = element.parentElement;
  while (parent && parent !== document.body) {
    const { overflowY } = getComputedStyle(parent);
    if (overflowY === "auto" || overflowY === "scroll") return parent;
    parent = parent.parentElement;
  }
  return null;
};

/** Номера страниц рядом с видимой областью; у страниц ожидается `data-page`. */
export const useVisiblePages = (
  containerRef: RefObject<HTMLElement | null>,
  pagesCount: number,
): ReadonlySet<number> => {
  const [visiblePages, setVisiblePages] = useState<ReadonlySet<number>>(
    () => new Set(),
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setVisiblePages((prev) => {
          const next = new Set(prev);
          for (const { target, isIntersecting } of entries) {
            const page = Number((target as HTMLElement).dataset.page);
            if (isIntersecting) next.add(page);
            else next.delete(page);
          }
          return next;
        });
      },
      { root: findScrollParent(container), rootMargin: PRELOAD_MARGIN },
    );
    for (const page of container.children) observer.observe(page);

    return () => observer.disconnect();
  }, [containerRef, pagesCount]);

  return visiblePages;
};
