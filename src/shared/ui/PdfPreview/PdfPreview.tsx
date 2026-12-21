import { lazy, Suspense } from "react";
import { Loader } from "../Loader";
import type { IPdfPreviewProps } from "./PdfPreviewContent";

const LazyPdfPreviewContent = lazy(() => import("./PdfPreviewContent"));

/** Ленивый просмотр PDF: не тянет `react-pdf`/`pdfjs` в стартовый бандл. */
export const PdfPreview = (props: IPdfPreviewProps) => (
  <Suspense fallback={<Loader />}>
    <LazyPdfPreviewContent {...props} />
  </Suspense>
);

export type { IPdfPreviewProps };
