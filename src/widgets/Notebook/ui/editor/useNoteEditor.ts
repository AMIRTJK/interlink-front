import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@shared/lib";
import { NoteEditor } from "../../editor/NoteEditor";
import { EMPTY_FORMAT, type IFormatState, type TPopoverTarget } from "../../editor/model";
import { attachFiles, saveFile, showError } from "../../lib/files";
import type { INoteDraft } from "../../model";
import type { INotebookService } from "../../service/notebookService";
import { TEXTS } from "../../texts";

/** Ширина панели ссылки и файла, как в EditorPopover. */
const POPOVER_WIDTH_PX = 320;
const POPOVER_GAP_PX = 8;

export interface IPopover {
  target: TPopoverTarget;
  top: number;
  left: number;
}

/** Панель едет вместе с текстом, поэтому место считаем от его обёртки, а не от окна. */
const placePopover = (target: TPopoverTarget, holder: HTMLElement): IPopover => {
  const box = holder.getBoundingClientRect();
  const maxLeft = Math.max(0, box.width - POPOVER_WIDTH_PX);
  return {
    target,
    top: target.rect.bottom - box.top + POPOVER_GAP_PX,
    left: Math.min(Math.max(0, target.rect.left - box.left), maxLeft),
  };
};

/**
 * Связывает редактор страницы с React: создаёт его после отрисовки пустого блока
 * и отдаёт правки автосохранению. `html` за время жизни компонента не меняется.
 */
export const useNoteEditor = (service: INotebookService, pageKey: string, html: string) => {
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<NoteEditor | null>(null);
  const [format, setFormat] = useState<IFormatState>(EMPTY_FORMAT);
  const [popover, setPopover] = useState<IPopover | null>(null);
  const [isAttaching, setIsAttaching] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const root = bodyRef.current;
    const title = titleRef.current;
    if (!root || !title) return;
    const { autosave, repository } = service;

    const editor = new NoteEditor({
      root,
      html,
      loadAttachment: (id) => repository.getAttachment(id),
      onChange: () => autosave.touch(pageKey),
      onFormat: setFormat,
      onPopover: (target) => setPopover(target && placePopover(target, root.parentElement ?? root)),
      onFiles: (files) => {
        setIsAttaching(true);
        void attachFiles(editor, repository, pageKey, files).finally(() => setIsAttaching(false));
      },
      onImage: (id, file) => saveFile(repository, pageKey, id, file),
      onCopyAttachment: async (sourceId, id) => {
        try {
          const isCopied = await repository.copyAttachment(sourceId, id, pageKey);
          if (!isCopied) toast.error(TEXTS.fileMissing);
        } catch (error) {
          showError(error);
        }
      },
      onToggleCheck: (isChecked) => setAnnouncement(isChecked ? TEXTS.checked : TEXTS.unchecked),
    });
    editorRef.current = editor;
    const read = (): INoteDraft => ({ title: title.value, html: editor.getHtml() });
    const detach = autosave.attach(pageKey, read);

    return () => {
      // Сначала снимаем последние правки, потом разбираем редактор.
      detach();
      editor.destroy();
      editorRef.current = null;
    };
  }, [service, pageKey, html]);

  const command = useCallback((run: (editor: NoteEditor) => void) => {
    if (editorRef.current) run(editorRef.current);
  }, []);

  return {
    titleRef,
    bodyRef,
    format,
    popover,
    closePopover: () => setPopover(null),
    isAttaching,
    announcement,
    command,
  };
};
