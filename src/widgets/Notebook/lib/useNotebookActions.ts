import { toast } from "@shared/lib";
import { resolveMutationErrorMessage } from "@shared/api";
import { removeNoteFromCache } from "../api/noteList";
import type { INotebook, INotePage, ISection, TSectionColor } from "../model";
import type { INotebookService } from "../service/notebookService";
import { isNotFound } from "../service/noteSync";
import { copyPage } from "../service/copyPage";
import { createDraftKey, createId } from "./createId";
import type { INewPage } from "./pages";

interface IOptions {
  service: INotebookService;
  removeNote: (id: number) => Promise<unknown>;
  setNewPage: (page: INewPage | null) => void;
  openKey: (key: string) => void;
  openNotebook: (id: string) => void;
  openSection: (notebookId: string, id: string) => void;
}

/** Действия с блокнотами, разделами и страницами. Возвращают `true`, если всё удалось. */
export const useNotebookActions = ({
  service,
  removeNote,
  setNewPage,
  openKey,
  openNotebook,
  openSection,
}: IOptions) => {
  const { repository, autosave, publish } = service;

  const attempt = async (action: () => Promise<void>): Promise<boolean> => {
    try {
      await action();
      return true;
    } catch (error) {
      toast.error(resolveMutationErrorMessage(error));
      return false;
    }
  };

  const createPage = (sectionId: string | null) => {
    const key = createDraftKey();
    setNewPage({ key, sectionId, createdAt: Date.now() });
    openKey(key);
  };

  return {
    createPage,

    createNotebook: (title: string) =>
      attempt(async () => {
        const notebook = { id: createId(), title, createdAt: Date.now() };
        await repository.saveNotebook(notebook);
        await publish();
        openNotebook(notebook.id);
      }),

    renameNotebook: (notebook: INotebook, title: string) =>
      attempt(async () => {
        await repository.saveNotebook({ ...notebook, title });
        await publish();
      }),

    deleteNotebook: (notebook: INotebook) =>
      attempt(async () => {
        await repository.deleteNotebook(notebook.id);
        await publish();
      }),

    createSection: (notebookId: string, title: string, color: TSectionColor) =>
      attempt(async () => {
        const section = { id: createId(), notebookId, title, color, createdAt: Date.now() };
        await repository.saveSection(section);
        await publish();
        openSection(notebookId, section.id);
      }),

    editSection: (section: ISection, title: string, color: TSectionColor) =>
      attempt(async () => {
        await repository.saveSection({ ...section, title, color });
        await publish();
      }),

    deleteSection: (id: string) =>
      attempt(async () => {
        await repository.deleteSection(id);
        await publish();
      }),

    movePage: (page: INotePage, sectionId: string | null) =>
      attempt(async () => {
        // Черновик пишет свой раздел при каждом сохранении, меняем и его.
        const entry = autosave.getEntry(page.key);
        await autosave.flush(page.key);
        if (entry) entry.sectionId = sectionId;
        await repository.patchNote(page.key, { noteId: page.noteId, sectionId });
        await publish(page.key);
      }),

    duplicatePage: (page: INotePage) =>
      attempt(async () => {
        const key = await copyPage(service, page);
        setNewPage({ key, sectionId: page.sectionId, createdAt: Date.now() });
        openKey(key);
      }),

    deletePage: (page: INotePage) =>
      attempt(async () => {
        await autosave.settle(page.key);
        const noteId = autosave.getEntry(page.key)?.noteId ?? page.noteId;
        if (noteId !== null) {
          try {
            await removeNote(noteId);
          } catch (error) {
            // Заметку уже удалили в другом месте — цель достигнута.
            if (!isNotFound(error)) {
              void autosave.flush(page.key);
              throw error;
            }
          }
        }
        autosave.forget(page.key);
        setNewPage(null);
        await repository.deleteNote(page.key).catch(() => undefined);
        if (noteId !== null) await removeNoteFromCache(noteId);
        await publish(page.key);
      }),

    resolve: (action: () => Promise<void>) => attempt(action),
  };
};

export type TNotebookActions = ReturnType<typeof useNotebookActions>;
