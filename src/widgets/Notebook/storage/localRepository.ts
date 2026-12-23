import type {
  IAttachment,
  ICreationAttempt,
  ILibrary,
  ILocalNote,
  INoteCreation,
  INotebook,
  ISection,
} from "../model";
import { DEFAULT_NOTEBOOK } from "../model";
import { ATTACHMENTS_BY_PAGE, LocalDatabase, toPromise } from "./indexedDb";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Файл могли убрать со страницы случайно: отмена ещё должна его вернуть. */
const ATTACHMENT_GRACE_MS = DAY_MS;
/** Пропавшую с сервера заметку забываем не сразу: список мог прийти устаревшим. */
const MISSING_GRACE_MS = 7 * DAY_MS;
const CREATION_CLAIM_MS = 60_000;

export type TNotePatch = Partial<Omit<ILocalNote, "key">>;

export interface ICreationClaim {
  isBusy: boolean;
  /** Прошлая попытка без ответа сервера: заметка могла уже появиться. */
  previous: INoteCreation | null;
  /** Заметку уже создала другая вкладка. */
  createdId: number | null;
}

const createLocalNote = (key: string): ILocalNote => ({
  key,
  noteId: null,
  sectionId: null,
  title: "",
  html: null,
  text: "",
  serverTitle: "",
  serverText: "",
  isPending: false,
  createdAt: Date.now(),
  savedAt: Date.now(),
  creation: null,
  backup: null,
  missingSince: null,
});

const deleteAttachments = async (store: IDBObjectStore, pageKey: string) => {
  const ids = await toPromise(store.index(ATTACHMENTS_BY_PAGE).getAllKeys(pageKey));
  ids.forEach((id) => store.delete(id));
};

/**
 * То, чего нет в API заметок: блокноты, разделы, оформление и вложения. У каждого
 * пользователя своя база, поэтому чужих заметок на общем компьютере не видно.
 *
 * При выходе из системы данные намеренно не стираем: оформление и вложения есть
 * только здесь, и вместе с ними пропали бы правки, не дошедшие до сервера.
 */
export class LocalRepository {
  private readonly db: LocalDatabase;

  constructor(userId: string) {
    this.db = new LocalDatabase(`interlink-notebook:${userId}`);
  }

  loadLibrary(): Promise<ILibrary> {
    return this.db.run(["notebooks", "sections", "notes"], "readwrite", async (tx) => {
      const notebookStore = tx.objectStore("notebooks");
      const [notebooks, sections, notes] = await Promise.all([
        toPromise<INotebook[]>(notebookStore.getAll()),
        toPromise<ISection[]>(tx.objectStore("sections").getAll()),
        toPromise<ILocalNote[]>(tx.objectStore("notes").getAll()),
      ]);
      if (notebooks.length === 0) {
        notebookStore.put(DEFAULT_NOTEBOOK);
        notebooks.push(DEFAULT_NOTEBOOK);
      }
      return {
        notebooks: notebooks.sort((first, second) => first.createdAt - second.createdAt),
        sections,
        notes: notes.map((note) => ({
          key: note.key,
          noteId: note.noteId,
          sectionId: note.sectionId,
          title: note.title,
          text: note.text,
          isPending: note.isPending,
          createdAt: note.createdAt,
          savedAt: note.savedAt,
          backupSavedAt: note.backup?.savedAt ?? null,
        })),
      };
    });
  }

  saveNotebook(notebook: INotebook): Promise<void> {
    return this.db.run(["notebooks"], "readwrite", async (tx) => {
      await toPromise(tx.objectStore("notebooks").put(notebook));
    });
  }

  saveSection(section: ISection): Promise<void> {
    return this.db.run(["sections"], "readwrite", async (tx) => {
      await toPromise(tx.objectStore("sections").put(section));
    });
  }

  /** Страницы не трогаем: без раздела они показываются в «Без раздела». */
  deleteSection(id: string): Promise<void> {
    return this.db.run(["sections"], "readwrite", async (tx) => {
      await toPromise(tx.objectStore("sections").delete(id));
    });
  }

  deleteNotebook(id: string): Promise<void> {
    return this.db.run(["notebooks", "sections"], "readwrite", async (tx) => {
      const store = tx.objectStore("sections");
      const sections = await toPromise<ISection[]>(store.getAll());
      sections
        .filter((section) => section.notebookId === id)
        .forEach((section) => store.delete(section.id));
      await toPromise(tx.objectStore("notebooks").delete(id));
    });
  }

  getNote(key: string): Promise<ILocalNote | undefined> {
    return this.db.run(["notes"], "readonly", (tx) =>
      toPromise<ILocalNote | undefined>(tx.objectStore("notes").get(key)),
    );
  }

  getPendingNotes(): Promise<ILocalNote[]> {
    return this.db.run(["notes"], "readonly", async (tx) => {
      const notes = await toPromise<ILocalNote[]>(tx.objectStore("notes").getAll());
      return notes.filter((note) => note.isPending && note.html !== null);
    });
  }

  patchNote(key: string, patch: TNotePatch): Promise<void> {
    return this.db.run(["notes"], "readwrite", async (tx) => {
      const store = tx.objectStore("notes");
      const current = await toPromise<ILocalNote | undefined>(store.get(key));
      await toPromise(store.put({ ...(current ?? createLocalNote(key)), ...patch }));
    });
  }

  deleteNote(key: string): Promise<void> {
    return this.db.run(["notes", "attachments"], "readwrite", async (tx) => {
      await deleteAttachments(tx.objectStore("attachments"), key);
      await toPromise(tx.objectStore("notes").delete(key));
    });
  }

  /**
   * Право создать заметку на сервере. Проверка и отметка в одной транзакции, чтобы
   * две вкладки не отправили один и тот же черновик дважды.
   */
  claimCreation(
    key: string,
    owner: string,
    attempt: ICreationAttempt,
  ): Promise<ICreationClaim> {
    return this.db.run(["notes"], "readwrite", async (tx) => {
      const store = tx.objectStore("notes");
      const note =
        (await toPromise<ILocalNote | undefined>(store.get(key))) ?? createLocalNote(key);
      if (note.noteId !== null) {
        return { isBusy: false, previous: null, createdId: note.noteId };
      }
      const previous = note.creation;
      const now = Date.now();
      if (previous && previous.owner !== owner && now - previous.claimedAt < CREATION_CLAIM_MS) {
        return { isBusy: true, previous, createdId: null };
      }
      const creation: INoteCreation = {
        // Прошлую попытку помним, пока не выяснится, дошла ли она.
        ...(previous ?? attempt),
        owner,
        claimedAt: now,
      };
      await toPromise(store.put({ ...note, creation }));
      return { isBusy: false, previous, createdId: null };
    });
  }

  /** Убирает локальную часть заметок, которых на сервере нет дольше льготного срока. */
  reconcile(serverIds: ReadonlySet<number>): Promise<void> {
    return this.db.run(["notes", "attachments"], "readwrite", async (tx) => {
      const store = tx.objectStore("notes");
      const now = Date.now();
      for (const note of await toPromise<ILocalNote[]>(store.getAll())) {
        if (note.noteId === null || note.isPending) continue;
        if (serverIds.has(note.noteId)) {
          if (note.missingSince !== null) store.put({ ...note, missingSince: null });
        } else if (note.missingSince === null) {
          store.put({ ...note, missingSince: now });
        } else if (now - note.missingSince > MISSING_GRACE_MS) {
          await deleteAttachments(tx.objectStore("attachments"), note.key);
          store.delete(note.key);
        }
      }
    });
  }

  addAttachment(attachment: IAttachment): Promise<void> {
    return this.db.run(["attachments"], "readwrite", async (tx) => {
      await toPromise(tx.objectStore("attachments").put(attachment));
    });
  }

  getAttachment(id: string): Promise<IAttachment | undefined> {
    return this.db.run(["attachments"], "readonly", (tx) =>
      toPromise<IAttachment | undefined>(tx.objectStore("attachments").get(id)),
    );
  }

  /** Копия файла для вставленной или продублированной страницы. */
  copyAttachment(sourceId: string, id: string, pageKey: string): Promise<boolean> {
    return this.db.run(["attachments"], "readwrite", async (tx) => {
      const store = tx.objectStore("attachments");
      const source = await toPromise<IAttachment | undefined>(store.get(sourceId));
      if (!source) return false;
      await toPromise(store.put({ ...source, id, pageKey, createdAt: Date.now() }));
      return true;
    });
  }

  cleanupAttachments(pageKey: string, usedIds: ReadonlySet<string>): Promise<void> {
    return this.db.run(["attachments"], "readwrite", async (tx) => {
      const store = tx.objectStore("attachments");
      const attachments = await toPromise<IAttachment[]>(
        store.index(ATTACHMENTS_BY_PAGE).getAll(pageKey),
      );
      const oldest = Date.now() - ATTACHMENT_GRACE_MS;
      attachments
        .filter(({ id, createdAt }) => !usedIds.has(id) && createdAt < oldest)
        .forEach(({ id }) => store.delete(id));
    });
  }
}
