import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

if (!pdfjs.GlobalWorkerOptions.workerSrc) {
  pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;
}

export interface IPdfPreviewProps {
  fileUrl?: string;
  docName?: string;
  isDarkMode?: boolean;
}

const PdfPreviewContent = ({
  fileUrl,
  docName,
  isDarkMode,
}: IPdfPreviewProps) => {
  const [numPages, setNumPages] = useState<number | null>(null);

  return (
    <div className={`docView__left ${isDarkMode ? "is-dark" : ""}`}>
      <div className="docView__left-header">
        <h3>{docName || "Название документа"}</h3>
      </div>
      <div className="docView__preview">
        {fileUrl ? (
          <Document
            file={fileUrl}
            onLoadSuccess={({ numPages: loadedPages }) => setNumPages(loadedPages)}
          >
            {Array.from(new Array(numPages ?? 0), (_, pageIndex) => (
              <Page key={`page-${pageIndex + 1}`} pageNumber={pageIndex + 1} width={800} />
            ))}
          </Document>
        ) : (
          <div className="preview-stub">Файл не выбран</div>
        )}
      </div>
    </div>
  );
};

export default PdfPreviewContent;
