import { useRef, useState } from "react";
import { Page } from "react-pdf";
import { useVisiblePages } from "./useVisiblePages";

const PAGE_WIDTH = 800;

interface IProps {
  pagesCount: number;
  /** Высота к ширине первой страницы — оценка для ещё не открытых страниц. */
  defaultRatio: number;
}

/**
 * Страницы документа. На canvas рисуются только те, что рядом с экраном:
 * остальные держат место по высоте, а ушедшие из кадра освобождают память.
 */
export const PdfPages = ({ pagesCount, defaultRatio }: IProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ratios, setRatios] = useState<Record<number, number>>({});
  const visiblePages = useVisiblePages(containerRef, pagesCount);

  const saveRatio = (pageNumber: number, ratio: number) =>
    setRatios((prev) =>
      prev[pageNumber] === ratio ? prev : { ...prev, [pageNumber]: ratio },
    );

  return (
    <div ref={containerRef}>
      {Array.from({ length: pagesCount }, (_, index) => {
        const pageNumber = index + 1;
        const ratio = ratios[pageNumber] ?? defaultRatio;
        return (
          <div
            key={pageNumber}
            data-page={pageNumber}
            style={{ height: Math.floor(PAGE_WIDTH * ratio) }}
          >
            {visiblePages.has(pageNumber) && (
              <Page
                pageNumber={pageNumber}
                width={PAGE_WIDTH}
                loading={null}
                onLoadSuccess={(page) => {
                  const { width, height } = page.getViewport({ scale: 1 });
                  saveRatio(pageNumber, height / width);
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
