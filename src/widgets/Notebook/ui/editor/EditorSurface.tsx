import type { KeyboardEvent } from "react";
import { getShortcutLetter } from "../../editor/shortcuts";
import { formatLongDate, formatPageDate, formatTime } from "../../lib/dates";
import { downloadAttachment } from "../../lib/files";
import { exportPage } from "../../lib/exportPage";
import { useNow } from "../../lib/useNow";
import type { TNotebookActions } from "../../lib/useNotebookActions";
import { TITLE_MAX_LENGTH, type INoteDraft, type ISaveState } from "../../model";
import type { INotebookService } from "../../service/notebookService";
import { TEXTS } from "../../texts";
import type { TDialog } from "../dialogs/model";
import { EditorHeader, type IEditorHeaderProps } from "./EditorHeader";
import { EditorPopover } from "./EditorPopover";
import { EditorToolbar } from "./EditorToolbar";
import { PageNotices } from "./PageNotices";
import { useNoteEditor } from "./useNoteEditor";
import "../../editor/editor.css";

export interface IPageEditorProps {
  service: INotebookService;
  header: IEditorHeaderProps;
  states: ReadonlyMap<string, ISaveState>;
  actions: TNotebookActions;
  /** Хранилище браузера доступно: можно прикреплять файлы и менять раздел. */
  canStore: boolean;
  onDialog: (dialog: TDialog) => void;
  onOpenKey: (key: string) => void;
}

interface IProps extends IPageEditorProps {
  content: INoteDraft;
}

export const EditorSurface = ({
  service,
  header,
  states,
  actions,
  canStore,
  onDialog,
  onOpenKey,
  content,
}: IProps) => {
  const { page } = header;
  const { autosave, repository, resolutions } = service;
  const now = useNow();
  const { titleRef, bodyRef, format, popover, closePopover, isAttaching, announcement, command } =
    useNoteEditor(service, page.key, content.html);
  const isBlank = page.noteId === null && !page.isUnsent;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (getShortcutLetter(event) !== "s") return;
    event.preventDefault();
    void autosave.flush(page.key);
  };

  const handleTitleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    command((editor) => editor.focusStart());
  };

  const handleExport = () =>
    command((editor) => {
      const draft = { title: titleRef.current?.value ?? "", html: editor.getHtml() };
      void actions.resolve(() => exportPage(repository, draft));
    });

  return (
    <div onKeyDown={handleKeyDown} className="flex h-full min-h-0 flex-col">
      <EditorHeader
        {...header}
        onRetry={() => void resolutions.retry(page.key)}
        menu={{
          isBlank,
          canMove: canStore,
          onRename: () => titleRef.current?.select(),
          onMove: () => onDialog({ kind: "move-page", page }),
          onDuplicate: () => void actions.duplicatePage(page),
          onExport: handleExport,
          onDelete: () => onDialog({ kind: "delete-page", page }),
        }}
      />
      <EditorToolbar
        format={format}
        isAttaching={isAttaching}
        canAttach={canStore}
        onCommand={command}
      />
      <div
        data-keep-scroll
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-16 pt-7 @3xl:px-12 @3xl:pt-10"
      >
        <div className="flex flex-col">
          <PageNotices
            page={page}
            states={states}
            resolutions={resolutions}
            actions={actions}
            onOpen={onOpenKey}
          />
          {/* Поле растёт вместе с текстом, но буквы чуть выше строки, и браузер рисовал
              прокрутку. Где поле расти не умеет, она нужна для длинного заголовка. */}
          <textarea
            ref={titleRef}
            rows={1}
            defaultValue={content.title}
            autoFocus={isBlank && !content.title}
            maxLength={TITLE_MAX_LENGTH}
            aria-label={TEXTS.titlePlaceholder}
            placeholder={TEXTS.titlePlaceholder}
            onInput={() => autosave.touch(page.key)}
            onKeyDown={handleTitleKeyDown}
            className="mt-1 w-full resize-none border-0 bg-transparent p-0 text-[28px] font-semibold leading-9 tracking-tight text-slate-900 outline-none field-sizing-content supports-[field-sizing:content]:overflow-hidden placeholder:text-slate-500 dark:text-white dark:placeholder:text-slate-400 @3xl:text-[34px] @3xl:leading-[44px]"
          />
          <p className="m-0 mb-7 mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {formatLongDate(page.createdAt || now)}
            {page.noteId !== null &&
              ` · Изменено: ${formatPageDate(page.updatedAt, now).toLowerCase()}, ${formatTime(page.updatedAt)}`}
          </p>
          <div className="relative">
            <div
              ref={bodyRef}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-label={TEXTS.body}
              data-placeholder={TEXTS.bodyPlaceholder}
              spellCheck
              className="notebook-editor min-h-72 text-slate-800 dark:text-slate-100"
            />
            {popover && (
              <EditorPopover
                key={`${popover.top}:${popover.left}:${popover.target.kind}`}
                popover={popover}
                onCommand={command}
                onDownload={(id) => void downloadAttachment(repository, id)}
                onClose={closePopover}
              />
            )}
          </div>
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </div>
      </div>
    </div>
  );
};
