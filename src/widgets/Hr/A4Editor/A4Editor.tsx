import { lazy, Suspense, useEffect, type ReactNode, type Ref } from "react";
import { cn } from "@shared/lib";
import type { TPanelPosition } from "../Documents/document/model";
import type { IDocumentContent } from "../Documents/model";
import type { IBlank } from "../Settings/blanks/model";
import { useA4Document } from "./lib/useA4Document";
import { useZoom } from "./lib/useZoom";
import { DOCUMENT_PARAGRAPH, type IA4EditorHandle } from "./model";
import { ParagraphGroups } from "./toolbar/ParagraphGroups";
import { TextGroups } from "./toolbar/TextGroups";
import { A4Canvas } from "./ui/A4Canvas";
import { PageSettings } from "./ui/PageSettings";
import { TextStats } from "./ui/TextStats";
import "./a4-document.css";

const ParagraphSettingsModal = lazy(() =>
  import("@entities/correspondence/documentEditor/paragraphDialog/ParagraphSettingsModal").then(
    (m) => ({ default: m.ParagraphSettingsModal }),
  ),
);

interface IProps {
  ref?: Ref<IA4EditorHandle>;
  /** Читается один раз: другой документ открывают с новым `key`. */
  initialContent: IDocumentContent;
  isReadOnly: boolean;
  /** Почему нельзя править — вместо панели инструментов. */
  readOnlyText: string;
  /** Бланки для выбора. */
  blanks: IBlank[];
  /** Бланк подписанного документа: `undefined` — документ не подписан, берём выбранный. */
  blankSnapshot?: IBlank | null;
  onChange: (content: IDocumentContent, isDirty: boolean) => void;
  /** Справа в строке инструментов. */
  toolbarEnd?: ReactNode;
  /** Панель статуса, файлов и версий. */
  panel: ReactNode;
  panelPosition: TPanelPosition;
}

const LAYOUT_CLASS: Record<TPanelPosition, string> = {
  left: "flex-row-reverse",
  right: "flex-row",
  top: "flex-col-reverse",
  bottom: "flex-col",
};

const PANEL_BORDER_CLASS: Record<TPanelPosition, string> = {
  left: "w-[300px] border-r",
  right: "w-[300px] border-l",
  top: "border-b",
  bottom: "border-t",
};

/** Лист A4 с панелью инструментов на ядре редактора писем. */
export const A4Editor = ({
  ref,
  initialContent,
  isReadOnly,
  readOnlyText,
  blanks,
  blankSnapshot,
  onChange,
  toolbarEnd,
  panel,
  panelPosition,
}: IProps) => {
  const sheet = useA4Document({
    ref,
    initialContent,
    getBlank: (blankId) =>
      blankSnapshot === undefined
        ? (blanks.find(({ id }) => id === blankId) ?? null)
        : blankSnapshot,
  });
  const { viewportRef, zoom, setZoom, scale } = useZoom(sheet.viewScaleRef);
  const { core, commands, html, blankId, margins, isDirty } = sheet;
  const { paragraph } = commands;

  useEffect(() => {
    onChange({ html, blankId, margins }, isDirty);
  }, [html, blankId, margins, isDirty, onChange]);

  return (
    <div className="rounded-3xl border border-zinc-200 bg-slate-500/5 dark:border-th-high/50 dark:bg-th-deep/40">
      <div className="ui-glass-overlay relative z-10 flex flex-wrap items-center gap-2 rounded-t-3xl border-b border-zinc-200 bg-white px-3 py-2.5 sm:px-5 lg:sticky lg:top-0 lg:z-[60] dark:border-th-high dark:bg-th-raised">
        {isReadOnly ? (
          <p className="text-[13px] text-slate-600 dark:text-slate-300">{readOnlyText}</p>
        ) : (
          <>
            <TextGroups
              commands={commands}
              format={sheet.format}
              active={core.activeFmt}
              fontSize={sheet.fontSize}
              canUndo={core.canUndo}
              canRedo={core.canRedo}
            />
            <ParagraphGroups commands={commands} format={sheet.format} active={core.activeFmt} />
          </>
        )}
        <div className="ml-auto flex min-w-0 items-center gap-2">{toolbarEnd}</div>
      </div>

      {/* Панель меняет место порядком во flex: перенос в разметке пересоздал бы редактор. */}
      <div className={cn("flex", LAYOUT_CLASS[panelPosition])}>
        <div className="min-w-0 flex-1">
          <PageSettings
            isReadOnly={isReadOnly}
            blanks={blanks}
            blankId={blankId}
            onBlankChange={sheet.setBlankId}
            margins={margins}
            onMarginsChange={sheet.setMargins}
            zoom={zoom}
            onZoomChange={setZoom}
          />
          <A4Canvas sheet={sheet} isReadOnly={isReadOnly} viewportRef={viewportRef} scale={scale} />
          <TextStats html={html} pageCount={sheet.pageCount} />
        </div>
        <aside
          aria-label="Сведения о документе"
          className={cn(
            "shrink-0 border-zinc-200 p-5 dark:border-th-high/70",
            PANEL_BORDER_CLASS[panelPosition],
          )}
        >
          {panel}
        </aside>
      </div>

      {paragraph.paragraphDialogOpen && (
        <Suspense fallback={null}>
          <ParagraphSettingsModal
            open
            initial={paragraph.paragraphInitialFormat}
            levelDisabled={paragraph.paragraphLevelDisabled}
            defaults={DOCUMENT_PARAGRAPH}
            onApply={paragraph.applyParagraphFormat}
            onClose={paragraph.closeParagraphDialog}
          />
        </Suspense>
      )}
    </div>
  );
};
