import { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { If } from "@shared/ui";
import type { PageOrientation, AttachedFile } from "../types";
import {
  useAttachmentPreviewFile,
  CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE,
} from "../lib/utils";
import { MountOnOpen } from "./MountOnOpen";
import { FilePreviewModal } from "./lazyModals";
import {
  CONTENT_CLASS,
  PAGE_PAD_H,
  PAGE_PAD_V,
  PREVIEW_SCROLL_CSS,
  contentStyle,
  type IPreviewStamp,
} from "./previewModal/model";
import { usePreviewPagination } from "./previewModal/usePreviewPagination";
import { usePreviewKeyboard } from "./previewModal/usePreviewKeyboard";
import { PreviewTitle } from "./previewModal/PreviewTitle";
import { usePreviewZoom } from "./previewModal/usePreviewZoom";
import { PreviewZoomControls } from "./previewModal/PreviewZoomControls";
import { PreviewAttachmentsMenu } from "./previewModal/PreviewAttachmentsMenu";
import { PreviewPageSheet } from "./previewModal/PreviewPageSheet";
import { PreviewPagination } from "./previewModal/PreviewPagination";

export const PreviewModal = ({
  editorHtml,
  pages: providedPages,
  stamp: providedStamp,
  orientation,
  fontSize = 14,
  onClose,
  stampVisible,
  stampPos,
  stampSize,
  stampSignerName,
  stampCertSerial,
  stampSignedAt,
  stampValidUntil,
  attachments,
}: {
  editorHtml: string;
  pages?: string[];
  stamp?: IPreviewStamp | null;
  orientation: PageOrientation;
  fontSize?: number;
  onClose: () => void;
  stampVisible: boolean;
  stampPos: { x: number; y: number };
  stampSize: { width: number; height: "auto" | number };
  stampSignerName: string;
  stampCertSerial: string;
  stampSignedAt: string;
  stampValidUntil: string;
  attachments?: AttachedFile[];
}) => {
  const isLandscape = orientation === "landscape";
  const pageWidth = isLandscape ? 1122 : 794;
  const pageHeight = isLandscape ? 794 : 1122;
  const contentWidth = pageWidth - PAGE_PAD_H * 2;
  const contentHeight = pageHeight - PAGE_PAD_V * 2;
  const CONTENT_STYLE = contentStyle(fontSize);

  const measureRef = useRef<HTMLDivElement>(null);
  // Вьюпорт прокрутки — нужен, чтобы «По размеру» считал зум по реальной
  // доступной области, а не по приблизительной window.innerHeight.
  const scrollRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [showAttachments, setShowAttachments] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState<AttachedFile | null>(null);
  const previewFile = useAttachmentPreviewFile(previewAttachment);

  const handlePagesReset = useCallback(() => setCurrentPage(0), []);

  const { pages, activeStamp } = usePreviewPagination({
    measureRef,
    editorHtml,
    providedPages,
    providedStamp,
    pageHeight,
    contentHeight,
    contentWidth,
    orientation,
    fontSize,
    stampVisible,
    stampPos,
    stampSize,
    onPagesReset: handlePagesReset,
  });

  const sheets = pages.length ? pages : [""];
  // Готовые страницы из редактора отрисовываем как есть (блоки спозиционированы
  // абсолютно), без собственных полей/перетекания.
  const usingProvidedPages = !!(providedPages && providedPages.length);

  const {
    zoom, scaleInput, zoomIn, zoomOut, zoomToFit,
    handleScaleInputChange, handleScaleInputFocus, handleScaleInputBlur, handleScaleInputKeyDown,
  } = usePreviewZoom({ scrollRef, pageWidth, pageHeight, sheetsCount: sheets.length, orientation });

  usePreviewKeyboard({ onClose, sheetsCount: sheets.length, setCurrentPage });

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex flex-col bg-th-high/80 backdrop-blur-sm select-none overflow-hidden h-screen w-screen"
        onClick={onClose}
      >
        {/* Скроллбар рабочей области — в тон тёмной модалке: тонкий, скруглённый,
            полупрозрачный, с подсветкой при наведении. */}
        <style>{PREVIEW_SCROLL_CSS}</style>

        {/* Хедер модального окна */}
        <div
          className="flex-shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-th-raised border-b border-th-higher h-16"
          onClick={(e) => e.stopPropagation()}
        >
          <PreviewTitle isLandscape={isLandscape} pagesCount={sheets.length} />

          <div className="flex items-center gap-2 flex-shrink-0">
            <PreviewZoomControls
              scaleInput={scaleInput}
              onZoomIn={zoomIn}
              onZoomOut={zoomOut}
              onZoomToFit={zoomToFit}
              onScaleChange={handleScaleInputChange}
              onScaleFocus={handleScaleInputFocus}
              onScaleBlur={handleScaleInputBlur}
              onScaleKeyDown={handleScaleInputKeyDown}
            />

            <PreviewAttachmentsMenu
              attachments={attachments}
              isOpen={showAttachments}
              onToggle={() => setShowAttachments(!showAttachments)}
              onPreview={setPreviewAttachment}
            />

            <button
              type="button"
              aria-label="Закрыть"
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 bg-th-high hover:bg-th-higher border border-th-higher text-white text-sm font-medium rounded-xl transition-colors"
            >
              <X size={15} />
              <span className="hidden sm:inline">Закрыть</span>
            </button>
          </div>
        </div>

        {/* Рабочая область */}
        <div
          className="flex-1 flex flex-col justify-between items-center py-4 overflow-hidden bg-th-base/10"
          onClick={() => {
            if (showAttachments) setShowAttachments(false);
            else onClose();
          }}
        >
          <div
            ref={scrollRef}
            className="preview-scroll flex-1 w-full overflow-auto p-4 flex"
            onClick={(e) => {
              e.stopPropagation();
              if (showAttachments) setShowAttachments(false);
            }}
          >
            <div
              style={{
                width: pageWidth * zoom,
                height: pageHeight * zoom,
                margin: "auto",
                flexShrink: 0,
                transition: "width 0.1s ease-out, height 0.1s ease-out",
              }}
            >
              <div
                style={{
                  width: pageWidth,
                  height: pageHeight,
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                  transition: "transform 0.1s ease-out",
                }}
              >
                <PreviewPageSheet
                  currentPage={currentPage}
                  sheets={sheets}
                  usingProvidedPages={usingProvidedPages}
                  contentStyle={CONTENT_STYLE}
                  activeStamp={activeStamp}
                  stampSignerName={stampSignerName}
                  stampCertSerial={stampCertSerial}
                  stampSignedAt={stampSignedAt}
                  stampValidUntil={stampValidUntil}
                />
              </div>
            </div>
          </div>

          {/* Пагинация */}
          <PreviewPagination
            currentPage={currentPage}
            total={sheets.length}
            onPrev={() => setCurrentPage((p) => Math.max(0, p - 1))}
            onNext={() => setCurrentPage((p) => Math.min(sheets.length - 1, p + 1))}
          />
        </div>

        {/* Скрытый измеритель */}
        <div
          ref={measureRef}
          aria-hidden
          className={CONTENT_CLASS}
          style={{
            ...CONTENT_STYLE,
            position: "absolute",
            top: 0,
            left: -99999,
            width: contentWidth,
            visibility: "hidden",
            pointerEvents: "none",
            zIndex: -1,
          }}
        />
        <If is={!!previewAttachment}>
          <MountOnOpen open>
            <FilePreviewModal
              file={previewFile}
              onClose={() => setPreviewAttachment(null)}
              unavailableNotice={CORRESPONDENCE_ATTACHMENT_PREVIEW_NOTICE}
            />
          </MountOnOpen>
        </If>
      </motion.div>
    </AnimatePresence>
  );
};
