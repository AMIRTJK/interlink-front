import type { ComponentProps } from "react";

import { If } from "@shared/ui";

import { EditorPageSheet } from "../EditorPageSheet";
import { EditorSurface } from "@entities/correspondence";
import { PageGrid } from "../PageGrid";
import { StampPlaceholder } from "../StampPlaceholder";
import { AuthorshipOverlay } from "../authorship";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

import { DocumentSidePanels } from "./DocumentSidePanels";

type TProps = ComponentProps<typeof DocumentSidePanels> &
  Pick<
    TComposeVm,
    | "pageCanvasRef"
    | "editorRef"
    | "stampRef"
    | "PAGE_WIDTH"
    | "PAGE_HEIGHT"
    | "PAGE_STRIDE"
    | "PAGE_GAP"
    | "PAGE_PAD_V"
    | "CONTENT_HEIGHT"
    | "marginLeft"
    | "marginRight"
    | "pageCount"
    | "pageToDelete"
    | "setPageToDelete"
    | "deletePage"
    | "gridEnabled"
    | "showAuthorshipMarks"
    | "authorship"
    | "handleEditorInput"
    | "handleEditorKeyDown"
    | "handleEditorClick"
    | "handleEditorMouseDown"
    | "handleStampMouseDown"
    | "handleStampResizeMouseDown"
    | "stampPos"
    | "stampSize"
  >;

/** Холст листов: бумага, сетка, подложки авторов, редактор, штамп и панели. */
export const EditorPageCanvas = (props: TProps) => {
  const {
    id,
    isReadOnly,
    pageCanvasRef,
    editorRef,
    stampRef,
    PAGE_WIDTH,
    PAGE_HEIGHT,
    PAGE_STRIDE,
    PAGE_GAP,
    PAGE_PAD_V,
    CONTENT_HEIGHT,
    marginLeft,
    marginRight,
    pageCount,
    pageToDelete,
    setPageToDelete,
    deletePage,
    gridEnabled,
    showAuthorshipMarks,
    authorship,
    handleEditorInput,
    handleEditorKeyDown,
    handleEditorClick,
    handleEditorMouseDown,
    stampVisible,
    finalSigner,
    handleStampMouseDown,
    handleStampResizeMouseDown,
    stampPos,
    stampSize,
  } = props;

  return (
    <div
      ref={pageCanvasRef}
      className="relative"
      style={{
        width: PAGE_WIDTH,
        height: pageCount * PAGE_STRIDE - PAGE_GAP,
        padding: `${PAGE_PAD_V}px ${marginRight}px ${PAGE_PAD_V}px ${marginLeft}px`,
        fontFamily: "Times New Roman, serif",
        fontSize: "14px",
        lineHeight: 1.8,
        color: "#1e293b",
        boxSizing: "border-box",
      }}
    >
      {Array.from({ length: pageCount }, (_, index) => (
        <EditorPageSheet
          key={index}
          index={index}
          pageCount={pageCount}
          pageStride={PAGE_STRIDE}
          pageHeight={PAGE_HEIGHT}
          isReadOnly={isReadOnly}
          pageToDelete={pageToDelete}
          deletePage={deletePage}
          setPageToDelete={setPageToDelete}
        />
      ))}
      {/* Сетка живёт в системе координат холста, а не листа: у
          листа есть 1px рамка, и вложенная сетка съезжала бы на
          неё относительно колонки набора и маркеров линейки.
          Идёт после листов и до редактора — поверх белой бумаги,
          но под текстом. В предпросмотр и печать не попадает: они
          собираются только из содержимого редактора. */}
      {gridEnabled &&
        Array.from({ length: pageCount }, (_, index) => (
          <PageGrid
            key={`grid${index}`}
            left={marginLeft}
            top={index * PAGE_STRIDE + PAGE_PAD_V}
            width={PAGE_WIDTH - marginLeft - marginRight}
            height={CONTENT_HEIGHT}
          />
        ))}
      {/* Рецензирование: подложки авторов ложатся под текст того
          же холста. Отдельного холста режим не открывает —
          сравнение версий живёт своей жизнью. */}
      <If is={showAuthorshipMarks}>
        <AuthorshipOverlay
          html={authorship.markedHtml}
          fragments={authorship.fragments}
          hostRef={pageCanvasRef}
          marginLeft={marginLeft}
          marginRight={marginRight}
          pagePadV={PAGE_PAD_V}
          contentHeight={CONTENT_HEIGHT}
        />
      </If>

      <EditorSurface
        editorRef={editorRef}
        isReadOnly={isReadOnly}
        contentHeight={CONTENT_HEIGHT}
        placeholder="Начните вводить текст письма..."
        onInput={handleEditorInput}
        onKeyDown={handleEditorKeyDown}
        onClick={handleEditorClick}
        onMouseDown={handleEditorMouseDown}
      />

      {/* Плавающий плейсхолдер ЭЦП - виден ТОЛЬКО ДО подписания.
											Показывает реальный рисунок ЭЦП фиксированного размера,
											который сохранится в документе при нажатии "Подписать". */}
      {stampVisible && finalSigner && !finalSigner.dsApplied && (
        <StampPlaceholder
          stampRef={stampRef}
          onMouseDown={handleStampMouseDown}
          onResizeMouseDown={handleStampResizeMouseDown}
          marginLeft={marginLeft}
          pagePadV={PAGE_PAD_V}
          stampPos={stampPos}
          stampSize={stampSize}
          signerName={finalSigner.name}
          signerInitials={finalSigner.initials}
        />
      )}
      {!!id && (
        <DocumentSidePanels {...props} />
      )}
    </div>
  );
};
