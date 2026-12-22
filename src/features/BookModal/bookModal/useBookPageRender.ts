import { useCallback, useEffect, type RefObject } from "react";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import type { FileItem } from "./bookModalModel";

interface IParams {
  pdfDoc: PDFDocumentProxy | null;
  pageNum: number;
  scale: number;
  currentFile: FileItem;
  htmlContent: string;
  wrapperRef: RefObject<HTMLDivElement | null>;
  viewportRef: RefObject<HTMLDivElement | null>;
}

/** Отрисовка текущей страницы PDF на canvas и масштаб HTML-просмотра (DOCX/XLS). */
export const useBookPageRender = ({
  pdfDoc,
  pageNum,
  scale,
  currentFile,
  htmlContent,
  wrapperRef,
  viewportRef,
}: IParams) => {
  const updateAlignment = useCallback(() => {
    if (wrapperRef.current && viewportRef.current) {
      if (wrapperRef.current.scrollWidth > viewportRef.current.clientWidth) {
        viewportRef.current.style.alignItems = "flex-start";
      } else {
        viewportRef.current.style.alignItems = "center";
      }
    }
  }, [wrapperRef, viewportRef]);

  useEffect(() => {
    if (!pdfDoc) return;

    let isCancelled = false;
    const renderPage = async () => {
      try {
        const page: PDFPageProxy = await pdfDoc.getPage(pageNum);
        if (isCancelled) return;
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        canvas.id = "pdfCanvas";
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        if (wrapperRef.current) {
          wrapperRef.current.innerHTML = "";
          wrapperRef.current.appendChild(canvas);
        }

        const renderContext = {
          canvasContext: ctx,
          viewport: viewport,
        };

        await page.render(renderContext as never).promise;

        if (!isCancelled) updateAlignment();
      } catch (err) {
        if (!isCancelled) console.error("Render error:", err);
      }
    };

    void renderPage();

    return () => {
      isCancelled = true;
    };
  }, [pdfDoc, pageNum, scale, wrapperRef, updateAlignment]);

  useEffect(() => {
    if (currentFile.type !== "pdf" && wrapperRef.current) {
      wrapperRef.current.style.zoom = String(scale);
      updateAlignment();
    }
  }, [scale, currentFile.type, htmlContent, wrapperRef, updateAlignment]);
};
