import { putNoteToCache } from "../api/noteList";
import type { INotesApi } from "../api/useNotesApi";
import { isSameContent, toServerTitle } from "../lib/content";
import { htmlToText } from "../lib/text";
import {
  RETRY_DELAY_MS,
  SAVE_DELAY_MS,
  SAVE_MAX_WAIT_MS,
  type INoteDraft,
  type INoteForm,
  type ISaveState,
  type IServerNote,
} from "../model";
import type { LocalRepository } from "../storage/localRepository";
import { toStorageError } from "../storage/storageError";
import { createNote, toSyncError, updateNote } from "./noteSync";
import {
  createEntry,
  isBlankDraft,
  isUnsaved,
  isWaitingForUser,
  takeDraft,
  toSaveState,
  type ISaveEntry,
} from "./saveEntry";

export interface IAutosaveSnapshot {
  states: ReadonlyMap<string, ISaveState>;
  /** Ключи страниц, получивших id на сервере в этом сеансе. */
  links: ReadonlyMap<number, string>;
}

interface IDependencies {
  repository: LocalRepository;
  /** Вошёл ли ещё тот пользователь, чьи это заметки. */
  isSessionActive: () => boolean;
  /** Правки записаны: обновить список и предупредить другие вкладки. */
  onSaved: (key: string) => void;
}

/**
 * Автосохранение страниц. Живёт вне React: правки не теряются, когда страницу или
 * сам блокнот закрыли раньше, чем ответил сервер. Каждая страница сохраняется
 * своей очередью, поэтому ответ по одной не затрагивает другую.
 *
 * Порядок записи: сначала браузер с отметкой «не отправлено», затем сервер. Если
 * вкладку закроют посередине, правки уйдут при следующем открытии блокнота.
 */
export class NoteAutosave {
  private readonly deps: IDependencies;
  private readonly entries = new Map<string, ISaveEntry>();
  private readonly listeners = new Set<() => void>();
  private snapshot: IAutosaveSnapshot = { states: new Map(), links: new Map() };
  private api: INotesApi | null = null;

  constructor(deps: IDependencies) {
    this.deps = deps;
  }

  bindApi(api: INotesApi) {
    this.api = api;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): IAutosaveSnapshot => this.snapshot;

  getEntry(key: string): ISaveEntry | undefined {
    return this.entries.get(key);
  }

  getEntries(): ISaveEntry[] {
    return [...this.entries.values()];
  }

  hasUnsaved(key: string): boolean {
    const entry = this.entries.get(key);
    return entry !== undefined && (isUnsaved(entry) || entry.saving !== null);
  }

  notify() {
    const entries = this.getEntries();
    this.snapshot = {
      states: new Map(entries.map((entry) => [entry.key, toSaveState(entry)])),
      links: new Map(
        entries.flatMap((entry): [number, string][] =>
          entry.noteId === null ? [] : [[entry.noteId, entry.key]],
        ),
      ),
    };
    this.listeners.forEach((listener) => listener());
  }

  ensureEntry(key: string, sectionId: string | null): ISaveEntry {
    const known = this.entries.get(key);
    if (known) return known;
    const entry = createEntry(key, sectionId);
    this.entries.set(key, entry);
    return entry;
  }

  /** Привязывает редактор к странице. Возвращает отвязку: она же сохраняет правки. */
  attach(key: string, read: () => INoteDraft) {
    const entry = this.entries.get(key);
    if (!entry) return () => undefined;
    entry.read = read;
    return () => {
      takeDraft(entry);
      if (entry.read === read) entry.read = null;
      if (this.entries.get(key) !== entry || !isUnsaved(entry)) return;
      void this.flush(key);
    };
  }

  touch(key: string) {
    const entry = this.entries.get(key);
    if (!entry) return;
    const now = Date.now();
    const isFirstTouch = !entry.isTouched;
    if (isFirstTouch) {
      entry.isTouched = true;
      entry.touchedAt = now;
      this.notify();
    }
    const maxDelay = Math.max(0, entry.touchedAt + SAVE_MAX_WAIT_MS - now);
    this.schedule(entry, Math.min(SAVE_DELAY_MS, maxDelay));
  }

  /** Отдаёт готовое содержимое на сохранение без редактора. */
  submit(entry: ISaveEntry, draft: INoteDraft): Promise<void> {
    entry.draft = draft;
    entry.isTouched = false;
    return this.run(entry);
  }

  create(key: string, sectionId: string | null, draft: INoteDraft): Promise<void> {
    return this.submit(this.ensureEntry(key, sectionId), draft);
  }

  flush(key: string): Promise<void> {
    const entry = this.entries.get(key);
    return entry && isUnsaved(entry) ? this.run(entry) : Promise.resolve();
  }

  flushAll() {
    this.entries.forEach((entry) => void this.flush(entry.key));
  }

  /** Ждёт, пока страница допишется: перед удалением нельзя обгонять свой же PUT. */
  async settle(key: string) {
    const entry = this.entries.get(key);
    if (!entry) return;
    this.clearTimer(entry);
    await entry.saving;
    this.clearTimer(entry);
  }

  forget(key: string) {
    const entry = this.entries.get(key);
    if (!entry) return;
    this.clearTimer(entry);
    this.entries.delete(key);
    this.notify();
  }

  private clearTimer(entry: ISaveEntry) {
    if (entry.timer) clearTimeout(entry.timer);
    entry.timer = null;
  }

  private schedule(entry: ISaveEntry, delay: number) {
    this.clearTimer(entry);
    entry.timer = setTimeout(() => void this.run(entry), delay);
  }

  run(entry: ISaveEntry): Promise<void> {
    this.clearTimer(entry);
    if (entry.saving) return entry.saving;
    entry.saving = this.saveAll(entry).finally(() => {
      entry.saving = null;
      this.notify();
    });
    this.notify();
    return entry.saving;
  }

  private async saveAll(entry: ISaveEntry): Promise<void> {
    for (;;) {
      const draft = takeDraft(entry);
      if (!draft || this.entries.get(entry.key) !== entry) return;
      if (entry.noteId === null && isBlankDraft(draft)) {
        // Из новой страницы всё стёрли: на сервере её ещё нет, и создавать незачем.
        await this.deps.repository.deleteNote(entry.key).catch(() => undefined);
      } else {
        const text = htmlToText(draft.html);
        await this.saveLocally(entry, draft, text);
        const isSent = await this.send(entry, draft, text);
        this.deps.onSaved(entry.key);
        if (!isSent) return;
      }
      if (entry.draft === draft) entry.draft = null;
      this.notify();
    }
  }

  private async saveLocally(entry: ISaveEntry, draft: INoteDraft, text: string) {
    try {
      const isNew = entry.noteId === null;
      await this.deps.repository.patchNote(entry.key, {
        title: draft.title,
        html: draft.html,
        text,
        isPending: true,
        savedAt: Date.now(),
        // Пустой id не пишем: заметку могла уже создать соседняя вкладка.
        ...(isNew ? {} : { noteId: entry.noteId }),
        ...(entry.note
          ? { serverTitle: entry.note.title, serverText: entry.note.description ?? "" }
          : {}),
        ...(isNew ? { sectionId: entry.sectionId, createdAt: entry.createdAt } : {}),
      });
      entry.localError = null;
    } catch (error) {
      entry.localError = toStorageError(error).message;
    }
  }

  private async write(
    entry: ISaveEntry,
    content: Pick<INoteForm, "title" | "description">,
    api: INotesApi,
  ): Promise<IServerNote> {
    const note =
      entry.noteId === null
        ? await createNote(entry, content, api, this.deps.repository)
        : await updateNote(entry, entry.noteId, content, api);
    entry.note = note;
    entry.noteId = note.id;
    entry.checkedAt = Date.now();
    // Связь id с ключом страницы нужна списку раньше самой заметки.
    this.notify();
    await putNoteToCache(note);
    return note;
  }

  private async send(entry: ISaveEntry, draft: INoteDraft, text: string): Promise<boolean> {
    if (isWaitingForUser(entry) || !this.api || !this.deps.isSessionActive()) return false;
    const content = { title: toServerTitle(draft.title), description: text };
    let note = entry.noteId === null ? null : entry.note;
    try {
      // Меняли только оформление: на сервере записывать нечего.
      if (!note || !isSameContent(note, content.title, content.description)) {
        note = await this.write(entry, content, this.api);
      }
      entry.problem = null;
    } catch (error) {
      const problem = toSyncError(error);
      entry.problem = { kind: problem.kind, message: problem.message };
      if (problem.isTransient) this.schedule(entry, RETRY_DELAY_MS);
      return false;
    }
    await this.deps.repository
      .patchNote(entry.key, {
        noteId: note.id,
        isPending: false,
        creation: null,
        serverTitle: note.title,
        serverText: note.description ?? "",
      })
      .catch((error: unknown) => {
        entry.localError = toStorageError(error).message;
      });
    return true;
  }
}
