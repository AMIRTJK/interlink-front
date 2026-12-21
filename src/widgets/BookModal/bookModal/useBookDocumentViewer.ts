import { useState, useEffect, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { FileItem, FILES } from "./bookModalModel";
import { renderDOCXBuffer, renderXLSBuffer } from "./documentRenderers";
import { useBookDragAndZoom } from "./useBookDragAndZoom";
import { useBookPageRender } from "./useBookPageRender";

// Подключение воркера
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export const useBookDocumentViewer = (isOpen: boolean) => {
  const [activeClass, setActiveClass] = useState(isOpen);
  const [cardOpen, setCardOpen] = useState(false);
  const [noPerspective, setNoPerspective] = useState(false);

  const [currentFile, setCurrentFile] = useState<FileItem>(FILES[0]);
  const [isLoading, setIsLoading] = useState(isOpen);
  const [error, setError] = useState<string | null>(null);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  const wrapperRef = useRef<HTMLDivElement>(null);

  const {
    scale,
    setScale,
    zoomInput,
    viewportRef,
    adjustZoom,
    handleZoomInputChange,
    commitZoom,
    handleZoomInputKeyDown,
    handleMouseDown,
    stopDrag,
    handleMouseMove,
  } = useBookDragAndZoom();

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setActiveClass(true);
      setNoPerspective(false);
      setCurrentFile(FILES[0]);
      setIsLoading(true);
      setError(null);
      setHtmlContent("");
      setPdfDoc(null);
      setPageNum(1);
      setScale(1.0);
    } else {
      setNoPerspective(false);
    }
  }

  // Блокировка скролла body
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    let isCancelled = false;
    const existingCanvas = wrapperRef.current?.querySelector("canvas");
    if (existingCanvas) {
      existingCanvas.remove();
    }

    const fetchDocument = async () => {
      try {
        const response = await fetch(currentFile.url);
        if (!response.ok) throw new Error("Ошибка сети");
        const buffer = await response.arrayBuffer();
        if (isCancelled) return;

        if (currentFile.type === "pdf") {
          try {
            const doc = await pdfjsLib.getDocument(buffer).promise;
            if (isCancelled) return;
            setPdfDoc(doc);
            setTotalPages(doc.numPages);
            setPageNum(1);

            const page = await doc.getPage(1);
            if (isCancelled) return;
            if (viewportRef.current) {
              const containerWidth = viewportRef.current.clientWidth - 40;
              const unscaledViewport = page.getViewport({ scale: 1 });
              const fitScale = containerWidth / unscaledViewport.width;
              setScale(Math.floor(fitScale * 100) / 100);
            }
          } catch (e: unknown) {
            console.error(e);
            if (!isCancelled && e instanceof Error) {
              setError(`Ошибка PDF: ${e.message}`);
            }
          }
        } else if (currentFile.type === "doc") {
          const content = await renderDOCXBuffer(buffer);
          if (!isCancelled) setHtmlContent(content);
        } else if (currentFile.type === "xls") {
          const content = await renderXLSBuffer(buffer);
          if (!isCancelled) setHtmlContent(content);
        }
      } catch (e: unknown) {
        if (isCancelled) return;
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError("Неизвестная ошибка загрузки");
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    void fetchDocument();

    return () => {
      isCancelled = true;
    };
  }, [isOpen, currentFile, setScale, viewportRef]);

  // Анимация открытия
  useEffect(() => {
    let t1: ReturnType<typeof setTimeout>;
    let t2: ReturnType<typeof setTimeout>;

    if (isOpen) {
      t1 = setTimeout(() => {
        setCardOpen(true);
        t2 = setTimeout(() => setNoPerspective(true), 1000);
      }, 700);
    } else {
      t1 = setTimeout(() => setCardOpen(false), 50);
      t2 = setTimeout(() => {
        setActiveClass(false);
        setPdfDoc(null);
        setHtmlContent("");
        if (wrapperRef.current) wrapperRef.current.innerHTML = "";
      }, 1000);
    }
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isOpen]);

  useBookPageRender({
    pdfDoc,
    pageNum,
    scale,
    currentFile,
    htmlContent,
    wrapperRef,
    viewportRef,
  });

  const changePage = (delta: number) => {
    if (!pdfDoc) return;
    const newPage = pageNum + delta;
    if (newPage >= 1 && newPage <= totalPages) {
      setPageNum(newPage);
    }
  };

  const downloadCurrentFile = () => {
    const link = document.createElement("a");
    link.href = currentFile.url;
    link.download =
      currentFile.type === "pdf"
        ? "doc.pdf"
        : currentFile.type === "doc"
          ? "doc.docx"
          : "table.xlsx";
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileSelect = (file: FileItem) => {
    if (currentFile.type !== file.type) {
      setCurrentFile(file);
      setIsLoading(true);
      setError(null);
      setHtmlContent("");
      setPdfDoc(null);
      setPageNum(1);
      setScale(1.0);
    }
  };

  return {
    activeClass,
    cardOpen,
    noPerspective,
    currentFile,
    isLoading,
    error,
    pageNum,
    totalPages,
    zoomInput,
    htmlContent,
    viewportRef,
    wrapperRef,
    changePage,
    adjustZoom,
    handleZoomInputChange,
    commitZoom,
    handleZoomInputKeyDown,
    downloadCurrentFile,
    handleFileSelect,
    handleMouseDown,
    stopDrag,
    handleMouseMove,
  };
};
