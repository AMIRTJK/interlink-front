import { fetchNote, putNoteToCache } from "../api/noteList";
import { toFieldTitle } from "../lib/content";
import { textToHtml } from "../lib/text";
import type { LocalRepository } from "../storage/localRepository";
import { PROBLEM_TEXTS } from "../texts";
import type { NoteAutosave } from "./NoteAutosave";
import { NoteSyncError } from "./noteSync";
import { takeDraft, type ISaveEntry } from "./saveEntry";

/** Решения, которые при расхождении версий принимает только пользователь. */
export interface IResolutions {
  /** Записать мою версию поверх серверной. */
  keepMine: (key: string) => Promise<void>;
  /** Показать серверную, свою отложить как другую версию. */
  takeServer: (key: string) => Promise<void>;
  /** Заметку удалили на сервере: создать её заново из моих правок. */
  recreate: (key: string) => Promise<void>;
  drop: (key: string) => Promise<void>;
  /** Поменять местами показанную и отложенную версии. */
  swapBackup: (key: string) => Promise<void>;
  dropBackup: (key: string) => Promise<void>;
  retry: (key: string) => Promise<void>;
}

export const createResolutions = (
  autosave: NoteAutosave,
  repository: LocalRepository,
  reload: (key: string) => Promise<void>,
  onChanged: (key: string) => void,
): IResolutions => {
  const getEntry = (key: string): ISaveEntry => {
    const entry = autosave.getEntry(key);
    if (!entry) throw new Error(PROBLEM_TEXTS.noId);
    return entry;
  };
  const fetchFresh = async (entry: ISaveEntry) => {
    const fresh = entry.noteId === null ? null : await fetchNote(entry.noteId);
    if (!fresh) throw new NoteSyncError("failed", PROBLEM_TEXTS.noId);
    return fresh;
  };

  return {
    keepMine: async (key) => {
      const entry = getEntry(key);
      entry.note = await fetchFresh(entry);
      entry.checkedAt = Date.now();
      entry.problem = null;
      await autosave.run(entry);
    },

    takeServer: async (key) => {
      const entry = getEntry(key);
      const fresh = await fetchFresh(entry);
      await autosave.settle(key);
      const draft = takeDraft(entry);
      // Сначала откладываем свою версию: если не удалось, ничего не меняем.
      await repository.patchNote(key, {
        noteId: fresh.id,
        ...(draft ? { backup: { ...draft, savedAt: Date.now() } } : {}),
        html: null,
        text: "",
        isPending: false,
        serverTitle: fresh.title,
        serverText: fresh.description ?? "",
      });
      entry.draft = null;
      entry.isTouched = false;
      entry.note = fresh;
      entry.problem = null;
      autosave.notify();
      await putNoteToCache(fresh);
      onChanged(key);
      await reload(key);
    },

    recreate: async (key) => {
      const entry = getEntry(key);
      await repository
        .patchNote(key, { noteId: null, creation: null })
        .catch(() => undefined);
      entry.noteId = null;
      entry.note = null;
      entry.creation = null;
      entry.problem = null;
      await autosave.run(entry);
    },

    drop: async (key) => {
      await autosave.settle(key);
      await repository.deleteNote(key);
      autosave.forget(key);
      onChanged(key);
    },

    swapBackup: async (key) => {
      const entry = getEntry(key);
      await autosave.flush(key);
      const local = await repository.getNote(key);
      if (!local?.backup) return;
      const shown = {
        title: toFieldTitle(entry.note?.title ?? local.title),
        html: local.html ?? textToHtml(entry.note?.description ?? ""),
      };
      await repository.patchNote(key, { backup: { ...shown, savedAt: Date.now() } });
      const { title, html } = local.backup;
      await autosave.submit(entry, { title, html });
      await reload(key);
    },

    dropBackup: async (key) => {
      await repository.patchNote(key, { backup: null });
      onChanged(key);
    },

    retry: async (key) => {
      await autosave.flush(key);
    },
  };
};
