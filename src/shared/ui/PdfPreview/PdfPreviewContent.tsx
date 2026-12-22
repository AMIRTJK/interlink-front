import { useState } from "react";
import { Document } from "react-pdf";
import type { PDFDocumentProxy } from "pdfjs-dist";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { PdfPages } from "./PdfPages";
import { PDF_DOCUMENT_OPTIONS, configurePdfWorker } from "./pdfWorker";

configurePdfWorker();

const A4_RATIO = Math.SQRT2;

export interface IPdfPreviewProps {
  fileUrl?: string;
  docName?: string;
  isDarkMode?: boolean;
}

interface ILayout {
  pagesCount: number;
  ratio: number;
}

const readFirstPageRatio = async (pdf: PDFDocumentProxy) => {
  try {
    const { width, height } = (await pdf.getPage(1)).getViewport({ scale: 1 });
    return height / width;
  } catch (error) {
    console.error("PDF: не удалось прочитать размер первой страницы", error);
    return A4_RATIO;
  }
};

const PdfDocument = ({ fileUrl }: { fileUrl: string }) => {
  const [layout, setLayout] = useState<ILayout | null>(null);

  const handleLoadSuccess = async (pdf: PDFDocumentProxy) => {
    const ratio = await readFirstPageRatio(pdf);
    setLayout({ pagesCount: pdf.numPages, ratio });
  };

  return (
    <Document
      file={fileUrl}
      options={PDF_DOCUMENT_OPTIONS}
      onLoadSuccess={(pdf) => void handleLoadSuccess(pdf)}
    >
      {layout && (
        <PdfPages pagesCount={layout.pagesCount} defaultRatio={layout.ratio} />
      )}
    </Document>
  );
};

const PdfPreviewContent = ({
  fileUrl,
  docName,
  isDarkMode,
}: IPdfPreviewProps) => (
  <div className={`docView__left ${isDarkMode ? "is-dark" : ""}`}>
    <div className="docView__left-header">
      <h3>{docName || "Название документа"}</h3>
    </div>
    <div className="docView__preview">
      {fileUrl ? (
        <PdfDocument key={fileUrl} fileUrl={fileUrl} />
      ) : (
        <div className="preview-stub">Файл не выбран</div>
      )}
    </div>
  </div>
);

export default PdfPreviewContent;
