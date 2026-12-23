import { fetchNote, getCachedNote, putNoteToCache } from "../api/noteList";
import { chooseContent, isSameContent, toFieldTitle } from "../lib/content";
import { getAttachmentIds, textToHtml } from "../lib/text";
import type { ILocalNote, INoteDraft, INotePage, IServerNote } from "../model";
import type { LocalRepository } from "../storage/localRepository";
import type { NoteAutosave } from "./NoteAutosave";
import { takeDraft } from "./saveEntry";

/** Текст изменили не в блокноте: оформленную версию откладываем, но не удаляем. */
const setAside = async (repository: LocalRepository, local: ILocalNote, note: IServerNote) => {
  if (local.html === null) return;
  await repository.patchNote(local.key, {
    backup: { title: local.title, html: local.html, savedAt: local.savedAt },
    html: null,
    text: "",
    isPending: false,
    serverTitle: note.title,
    serverText: note.description ?? "",
  });
};

const cleanupFiles = (repository: LocalRepository, local: ILocalNote) => {
  const used = getAttachmentIds(`${local.html ?? ""}${local.backup?.html ?? ""}`);
  repository.cleanupAttachments(local.key, new Set(used)).catch(() => undefined);
};

/** Содержимое страницы для показа. Неотправленные правки важнее всего остального. */
export const openPage = async (
  autosave: NoteAutosave,
  repository: LocalRepository,
  { key, noteId, sectionId }: Pick<INotePage, "key" | "noteId" | "sectionId">,
  onSetAside: (key: string) => void,
): Promise<INoteDraft> => {
  const entry = autosave.ensureEntry(key, sectionId);
  const kept = takeDraft(entry);
  if (kept) return kept;

  const id = entry.noteId ?? noteId;
  const local = await repository.getNote(key).catch(() => undefined);
  let note = id === null ? null : getCachedNote(id);
  let source = chooseContent(note, local);

  // Список мог устареть, а сохранила заметку соседняя вкладка: прежде чем
  // отложить оформление, сверяемся с самим сервером.
  if (source === "superseded" && id !== null) {
    const fresh = await fetchNote(id).catch(() => null);
    if (fresh) {
      note = fresh;
      source = chooseContent(fresh, local);
      await putNoteToCache(fresh);
    } else if (note && local) {
      // Проверить не удалось: основой считаем прежний текст, и перед записью
      // расхождение всплывёт как конфликт, а не потеряется.
      note = { ...note, title: local.serverTitle, description: local.serverText };
      source = "local";
    }
  }

  if (local && note && source === "superseded") {
    await setAside(repository, local, note)
      .then(() => onSetAside(key))
      .catch(() => undefined);
  }

  // Пока ждали ответа, в уже открытой странице могли продолжить печатать.
  const typed = takeDraft(entry);
  if (typed) return typed;
  entry.noteId = id;
  entry.note = note;
  entry.checkedAt = 0;
  entry.problem = null;

  if (local) cleanupFiles(repository, local);
  if (local?.html && source === "unsent") {
    const draft = { title: toFieldTitle(local.title), html: local.html };
    void autosave.submit(entry, draft);
    return draft;
  }
  if (local?.html && source === "local") {
    return { title: toFieldTitle(note?.title ?? local.title), html: local.html };
  }
  return {
    title: toFieldTitle(note?.title ?? ""),
    html: textToHtml(note?.description ?? ""),
  };
};

/** Дослать правки, которые остались с прошлого раза и не разошлись с сервером. */
export const resumePending = async (autosave: NoteAutosave, repository: LocalRepository) => {
  const pending = await repository.getPendingNotes().catch(() => []);
  for (const local of pending) {
    if (autosave.getEntry(local.key) || local.html === null) continue;
    const note = local.noteId === null ? null : getCachedNote(local.noteId);
    const isUntouched = note !== null && isSameContent(note, local.serverTitle, local.serverText);
    if (local.noteId !== null && !isUntouched) continue;
    const entry = autosave.ensureEntry(local.key, local.sectionId);
    entry.createdAt = local.createdAt;
    entry.noteId = local.noteId;
    entry.note = note;
    void autosave.submit(entry, { title: toFieldTitle(local.title), html: local.html });
  }
};
