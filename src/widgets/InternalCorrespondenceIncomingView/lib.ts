export {
  PAGE_WIDTH,
  PAGE_HEIGHT,
  PAGE_PAD_H,
  PAGE_PAD_V,
  PAGE_GAP,
  PAGE_STRIDE,
  CONTENT_WIDTH,
  CONTENT_HEIGHT,
  CONTENT_CLASS,
  contentStyle,
  type StampInfo,
} from "./incomingViewLib/incomingViewGeometry";

export {
  truncateToChars,
  dropChars,
  brAtCharBoundary,
  removeLeadingBr,
  restoreBoundaryBr,
  wordBoundaryBefore,
  structuralBreakBefore,
} from "./incomingViewLib/incomingViewTruncate";

export { ATOMIC, BLOCK_TAGS, paginateHtml } from "./incomingViewLib/paginateHtml";
export { downloadDocumentPdf } from "./incomingViewLib/downloadDocumentPdf";
