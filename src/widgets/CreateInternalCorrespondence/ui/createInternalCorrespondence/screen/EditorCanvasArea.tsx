import type { ComponentProps } from "react";
import { FileType } from "lucide-react";

import { If } from "@shared/ui";

import { EDITOR_BASE_FONT_SIZE } from "../../../lib/constants";
import { cn } from "../../../lib/utils";
import { NavigationPane } from "../../NavigationPane";
import { OriginalLetterCanvas } from "../../OriginalLetterCanvas";
import { VersionCompareCanvas } from "../../VersionCompareCanvas";
import { EDITOR_RULER_OFFSET, EditorRuler } from "../EditorRuler";
import { AuthorshipHoverLayer } from "../authorship";
import type { TComposeVm } from "../compose/useCreateInternalCorrespondence";

import { EditorPageCanvas } from "./EditorPageCanvas";

type TProps = ComponentProps<typeof EditorPageCanvas> &
  Pick<
    TComposeVm,
    | "handleEditorDrop"
    | "handleEditorDragOver"
    | "handleEditorDragLeave"
    | "isDraggingWord"
    | "showOriginalLetterSides"
    | "navPaneEnabled"
    | "navPaneWrapRef"
    | "toggleNavPane"
    | "rootScrollRef"
    | "stickyHeaderRef"
    | "editorContent"
    | "getEditorPagesReadOnly"
    | "showAuthorshipInCompare"
    | "rulerEnabled"
    | "versionCompareSheets"
    | "panelMode"
    | "panelSource"
    | "originalCanvasWrapRef"
    | "originalSheets"
    | "originalCurrent"
    | "setMarginLeft"
    | "setMarginRight"
  >;

/**
 * Серая область холста: приём перетаскиваемого .docx, область навигации,
 * вторая колонка (сравнение версий или входящее письмо), линейка и листы.
 */
export const EditorCanvasArea = (props: TProps) => {
  const {
    isReadOnly,
    handleEditorDrop,
    handleEditorDragOver,
    handleEditorDragLeave,
    isDraggingWord,
    showOriginalLetterSides,
    showVersionCompareSides,
    panelsInToolbar,
    navPaneEnabled,
    navPaneWrapRef,
    toggleNavPane,
    editorRef,
    rootScrollRef,
    stickyHeaderRef,
    pageCanvasRef,
    editorContent,
    pageCount,
    PAGE_STRIDE,
    PAGE_WIDTH,
    PAGE_HEIGHT,
    getEditorPagesReadOnly,
    activeVersion,
    showAuthorshipInCompare,
    authorship,
    rulerEnabled,
    versionCompareSheets,
    panelMode,
    panelSource,
    originalCanvasWrapRef,
    originalSheets,
    originalCurrent,
    marginLeft,
    marginRight,
    setMarginLeft,
    setMarginRight,
  } = props;

  return (
    <div
      className="bg-[#E8EAED] dark:bg-th-deep overflow-auto rounded-b-2xl relative"
      style={{ minHeight: 420 }}
      {...(!isReadOnly
        ? {
            onDrop: handleEditorDrop,
            onDragOver: handleEditorDragOver,
            onDragLeave: handleEditorDragLeave,
          }
        : {})}
    >
      {/* Подсказка при перетаскивании .docx в редактор */}
      {isDraggingWord && !isReadOnly && (
        <div className="absolute inset-0 z-[60] m-3 rounded-2xl border-2 border-dashed border-th-accent-400 bg-th-accent-50/80 backdrop-blur-[1px] flex items-center justify-center pointer-events-none dark:bg-th-accent-900/35">
          <div className="flex flex-col items-center gap-2 text-th-accent-700">
            <FileType size={32} />
            <span className="text-sm font-semibold">
              Отпустите, чтобы импортировать документ Word
            </span>
          </div>
        </div>
      )}
      {/* Вкладки-цилиндры висят абсолютом слева от холста (left: -36px)
          и в расчёт центрирования не попадают. В режиме двух колонок
          свободного места по бокам почти не остаётся, поэтому они
          прижимались к краю экрана — резервируем слева место под них.
          Класс padding-left задаём одной веткой: cn() не разрешает
          конфликты Tailwind, поэтому pl-8 и pl-28 рядом стоять не могут. */}
      <div className={cn(
        "py-8 pr-8 flex justify-center items-start gap-12 w-full",
        (showOriginalLetterSides || showVersionCompareSides) && "min-w-max",
        (showOriginalLetterSides || showVersionCompareSides) && !panelsInToolbar
          ? "pl-28"
          : "pl-8"
      )}>
        {/* Область навигации пришвартована слева от листа, как в Word.
            Обёртка нужна для sticky-эмуляции (см. эффект ниже). */}
        {navPaneEnabled && (
          <div ref={navPaneWrapRef} className="order-0 shrink-0">
            <NavigationPane
              onClose={() => toggleNavPane(false)}
              editorRef={editorRef}
              scrollerRef={rootScrollRef}
              headerRef={stickyHeaderRef}
              canvasRef={pageCanvasRef}
              editorContent={editorContent}
              pageCount={pageCount}
              pageStride={PAGE_STRIDE}
              pageWidth={PAGE_WIDTH}
              pageHeight={PAGE_HEIGHT}
              fontSize={EDITOR_BASE_FONT_SIZE}
              getPages={getEditorPagesReadOnly}
            />
          </div>
        )}

        {/* Сравнение версий: колонка листов, выровненная постранично с
            основным холстом. Ни sticky, ни собственной прокрутки —
            обе колонки едут вместе с прокруткой страницы, поэтому
            страница N версии всегда стоит напротив страницы N
            актуального документа. */}
        <If is={Boolean(showVersionCompareSides && activeVersion)}>
          <AuthorshipHoverLayer
            enabled={showAuthorshipInCompare}
            fragments={authorship.fragments}
            className="shrink-0 order-2"
            // Включённая линейка опускает основной холст на свою
            // высоту — сдвигаем колонку версии на столько же, иначе
            // страницы разъедутся.
            style={{ paddingTop: rulerEnabled ? EDITOR_RULER_OFFSET : 0 }}
          >
            <VersionCompareCanvas
              sheets={versionCompareSheets.pages}
              stamp={versionCompareSheets.stamp}
              fontSize={EDITOR_BASE_FONT_SIZE}
            />
          </AuthorshipHoverLayer>
        </If>

        <If is={Boolean(showOriginalLetterSides && panelMode && panelSource)}>
          <div ref={originalCanvasWrapRef} className="shrink-0 order-2">
            <OriginalLetterCanvas
              sheets={originalSheets.pages}
              stamp={originalSheets.stamp}
              page={originalCurrent}
              fitToViewport={pageCount > 1}
            />
          </div>
        </If>

        <div className="order-1 flex flex-col items-center">
        {rulerEnabled && (
          <EditorRuler
            pageWidth={PAGE_WIDTH}
            marginLeft={marginLeft}
            marginRight={marginRight}
            onChange={(side, value) =>
              side === "left"
                ? setMarginLeft(value)
                : setMarginRight(value)
            }
          />
        )}
        <EditorPageCanvas {...props} />
        </div>

      </div>
    </div>
  );
};
