import { queryClient, tokenControl } from "@shared/lib";
import { getCachedList, refreshNoteList } from "../api/noteList";
import { isSameContent } from "../lib/content";
import type { IServerNote } from "../model";
import { LocalRepository } from "../storage/localRepository";
import { NoteAutosave } from "./NoteAutosave";
import { resumePending } from "./openPage";
import { createResolutions, type IResolutions } from "./resolutions";
import { isUnsaved } from "./saveEntry";

const QUERY_ROOT = "notebook";

export interface INotebookService {
  repository: LocalRepository;
  autosave: NoteAutosave;
  resolutions: IResolutions;
  libraryKey: readonly unknown[];
  getContentKey: (key: string) => readonly unknown[];
  /** Перечитать локальную часть и сообщить об изменении другим вкладкам. */
  publish: (key?: string) => Promise<void>;
  /** Открытые страницы, текст которых на сервере изменили не здесь, перечитать. */
  followServer: (notes: readonly IServerNote[]) => void;
  /** После первой загрузки: дослать прошлые правки и забыть удалённые заметки. */
  catchUp: () => Promise<void>;
}

const readChangedKey = (message: unknown): string | null =>
  typeof message === "object" &&
  message !== null &&
  "key" in message &&
  typeof message.key === "string"
    ? message.key
    : null;

const createService = (userId: string): INotebookService => {
  const repository = new LocalRepository(userId);
  const libraryKey = [QUERY_ROOT, userId, "library"] as const;
  const getContentKey = (key: string) => [QUERY_ROOT, userId, "content", key] as const;
  const channel =
    typeof BroadcastChannel === "undefined"
      ? null
      : new BroadcastChannel(`interlink-notebook:${userId}`);

  const refreshLibrary = () => queryClient.invalidateQueries({ queryKey: libraryKey });
  const publish = async (key?: string) => {
    channel?.postMessage({ key: key ?? null });
    await refreshLibrary();
  };
  const reload = (key: string) =>
    queryClient.invalidateQueries({ queryKey: getContentKey(key) });

  const autosave = new NoteAutosave({
    repository,
    isSessionActive: () => tokenControl.getUserId() === userId && Boolean(tokenControl.get()),
    onSaved: (key) => void publish(key),
  });

  /** Страницы, которые соседняя вкладка изменила, пока эта была скрыта. */
  const changedWhileHidden = new Set<string>();

  const followTab = async (keys: readonly string[]) => {
    // Сначала список, потом страница: со старым списком свежая запись соседней
    // вкладки выглядела бы устаревшей.
    await refreshNoteList();
    keys
      .filter((key) => autosave.getEntry(key)?.read && !autosave.hasUnsaved(key))
      .forEach((key) => void reload(key));
  };

  channel?.addEventListener("message", ({ data }: MessageEvent<unknown>) => {
    const key = readChangedKey(data);
    const entry = key === null ? undefined : autosave.getEntry(key);
    // Перед следующей записью страницу обязательно сверим с сервером.
    if (entry) entry.checkedAt = 0;
    void refreshLibrary();
    if (key !== null && document.hidden) changedWhileHidden.add(key);
    else void followTab(key === null ? [] : [key]);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      autosave.flushAll();
      return;
    }
    if (changedWhileHidden.size === 0) return;
    void followTab([...changedWhileHidden]);
    changedWhileHidden.clear();
  });
  window.addEventListener("pagehide", () => autosave.flushAll());
  window.addEventListener("online", () => autosave.flushAll());
  window.addEventListener("beforeunload", (event) => {
    autosave.flushAll();
    // Правки, записанные в браузер, уйдут на сервер позже. Удерживаем вкладку,
    // только если их нет больше нигде.
    const hasOnlyCopy = autosave
      .getEntries()
      .some((entry) => isUnsaved(entry) && entry.localError !== null);
    if (hasOnlyCopy) event.preventDefault();
  });

  const followServer = (notes: readonly IServerNote[]) => {
    for (const entry of autosave.getEntries()) {
      const note = notes.find(({ id }) => id === entry.noteId);
      if (!note || !entry.note || autosave.hasUnsaved(entry.key)) continue;
      if (isSameContent(note, entry.note.title, entry.note.description ?? "")) {
        entry.note = note;
      } else if (entry.read) {
        void reload(entry.key);
      }
    }
  };

  const catchUp = async () => {
    await resumePending(autosave, repository);
    const { notes, isComplete } = getCachedList();
    if (!isComplete) return;
    // Не вышло сейчас — выйдет в следующий раз, показывать тут нечего.
    await repository.reconcile(new Set(notes.map(({ id }) => id))).catch(() => undefined);
  };

  return {
    repository,
    autosave,
    resolutions: createResolutions(autosave, repository, reload, (key) => void publish(key)),
    libraryKey,
    getContentKey,
    publish,
    followServer,
    catchUp,
  };
};

const services = new Map<string, INotebookService>();

/** Один на пользователя и живёт до закрытия вкладки, чтобы правки дошли и после ухода с экрана. */
export const getNotebookService = (userId: string): INotebookService => {
  const known = services.get(userId);
  if (known) return known;
  const service = createService(userId);
  services.set(userId, service);
  return service;
};

