import type {
  ILibrary,
  INotebook,
  INotePage,
  ISectionView,
  IServerNote,
  TLocalNoteSummary,
  TPageSort,
} from "../model";

/** Раздел для заметок, которым ещё не выбрали место, живёт в первом блокноте. */
export const NO_SECTION: ISectionView = { id: "none", title: "Без раздела", color: null };

export interface INewPage {
  key: string;
  sectionId: string | null;
  createdAt: number;
}

export const getServerKey = (noteId: number): string => `note-${noteId}`;

const toTime = (value: string, fallback: number): number => {
  const time = Date.parse(value);
  return Number.isNaN(time) ? fallback : time;
};

const indexByNoteId = (notes: readonly TLocalNoteSummary[]) => {
  const index = new Map<number, TLocalNoteSummary>();
  for (const note of notes) {
    if (note.noteId === null) continue;
    const known = index.get(note.noteId);
    if (!known || known.savedAt < note.savedAt) index.set(note.noteId, note);
  }
  return index;
};

/**
 * Сводит заметки сервера с их локальной частью. `links` — ключи страниц, только
 * что получивших id: без них ключ сменился бы, и редактор пересоздался под руками.
 */
export const buildPages = (
  serverNotes: readonly IServerNote[],
  localNotes: readonly TLocalNoteSummary[],
  links: ReadonlyMap<number, string>,
  newPage: INewPage | null,
): INotePage[] => {
  const byNoteId = indexByNoteId(localNotes);
  const byKey = new Map(localNotes.map((note) => [note.key, note]));
  const serverIds = new Set(serverNotes.map((note) => note.id));
  const pages = new Map<string, INotePage>();

  for (const note of serverNotes) {
    const linkedKey = links.get(note.id);
    const local = linkedKey ? byKey.get(linkedKey) : byNoteId.get(note.id);
    const key = linkedKey ?? local?.key ?? getServerKey(note.id);
    const createdAt = toTime(note.created_at, 0);
    const newPageSection = newPage?.key === key ? newPage.sectionId : null;
    pages.set(key, {
      key,
      noteId: note.id,
      sectionId: local ? local.sectionId : newPageSection,
      title: note.title,
      text: note.description ?? "",
      createdAt,
      updatedAt: toTime(note.updated_at, createdAt),
      isUnsent: local?.isPending ?? false,
      backupSavedAt: local?.backupSavedAt ?? null,
    });
  }

  for (const local of localNotes) {
    const isOnServer = local.noteId !== null && serverIds.has(local.noteId);
    if (!local.isPending || isOnServer || pages.has(local.key)) continue;
    pages.set(local.key, {
      key: local.key,
      noteId: local.noteId,
      sectionId: local.sectionId,
      title: local.title,
      text: local.text,
      createdAt: local.createdAt,
      updatedAt: local.savedAt,
      isUnsent: true,
      backupSavedAt: local.backupSavedAt,
    });
  }

  if (newPage && !pages.has(newPage.key)) {
    pages.set(newPage.key, {
      key: newPage.key,
      noteId: null,
      sectionId: newPage.sectionId,
      title: "",
      text: "",
      createdAt: newPage.createdAt,
      updatedAt: newPage.createdAt,
      isUnsent: false,
      backupSavedAt: null,
    });
  }
  return [...pages.values()];
};

export const sortPages = (pages: readonly INotePage[], sort: TPageSort): INotePage[] =>
  [...pages].sort((first, second) => {
    if (sort === "title") {
      const order = first.title.localeCompare(second.title, "ru", {
        numeric: true,
        sensitivity: "base",
      });
      if (order !== 0) return order;
    }
    return sort === "created"
      ? second.createdAt - first.createdAt
      : second.updatedAt - first.updatedAt;
  });

export const getSections = (library: ILibrary, notebook: INotebook): ISectionView[] => {
  const own = library.sections
    .filter((section) => section.notebookId === notebook.id)
    .sort((first, second) => first.createdAt - second.createdAt)
    .map(({ id, title, color }): ISectionView => ({ id, title, color }));
  return library.notebooks[0]?.id === notebook.id ? [...own, NO_SECTION] : own;
};

/** Раздел страницы; если его удалили, страница возвращается в «Без раздела». */
const getSectionId = (page: INotePage, library: ILibrary): string =>
  library.sections.find(({ id }) => id === page.sectionId)?.id ?? NO_SECTION.id;

export interface IPlaceQuery {
  book: string;
  section: string;
  page: string;
}

export interface IPlace {
  notebook: INotebook;
  sections: ISectionView[];
  section: ISectionView | null;
  pages: INotePage[];
  page: INotePage | null;
}

/**
 * Место в блокноте по адресу. Адрес мог устареть (страницу удалили или перенесли),
 * поэтому страница определяет раздел, раздел — блокнот, а неизвестное заменяется.
 */
export const resolvePlace = (
  library: ILibrary,
  allPages: readonly INotePage[],
  query: IPlaceQuery,
  sort: TPageSort,
): IPlace | null => {
  const firstNotebook = library.notebooks[0];
  if (!firstNotebook) return null;

  const isEmptyQuery = !query.page && !query.section && !query.book;
  const wantedPage = isEmptyQuery
    ? sortPages(allPages, "updated")[0]
    : allPages.find((page) => page.key === query.page || String(page.noteId) === query.page);
  const wantedSectionId = wantedPage ? getSectionId(wantedPage, library) : query.section;

  const notebookId =
    wantedSectionId === NO_SECTION.id
      ? firstNotebook.id
      : (library.sections.find(({ id }) => id === wantedSectionId)?.notebookId ?? query.book);
  const notebook = library.notebooks.find(({ id }) => id === notebookId) ?? firstNotebook;
  const sections = getSections(library, notebook);
  const section = sections.find(({ id }) => id === wantedSectionId) ?? sections[0] ?? null;
  const pages = section
    ? sortPages(allPages.filter((page) => getSectionId(page, library) === section.id), sort)
    : [];
  return { notebook, sections, section, pages, page: wantedPage ?? pages[0] ?? null };
};

export interface ISearchHit {
  page: INotePage;
  section: ISectionView;
  /** Фрагмент текста вокруг совпадения; `null`, если нашлось только в заголовке. */
  excerpt: { before: string; match: string; after: string } | null;
}

const EXCERPT_BEFORE = 24;
const EXCERPT_AFTER = 60;

const fold = (value: string): string => value.toLowerCase().replace(/ё/g, "е");

const getExcerpt = (text: string, words: readonly string[]): ISearchHit["excerpt"] => {
  const flat = text.replace(/\s+/g, " ");
  const folded = fold(flat);
  const word = words.find((item) => folded.includes(item));
  if (!word) return null;
  const start = folded.indexOf(word);
  const end = start + word.length;
  const from = Math.max(0, start - EXCERPT_BEFORE);
  return {
    before: (from > 0 ? "…" : "") + flat.slice(from, start),
    match: flat.slice(start, end),
    after: flat.slice(end, end + EXCERPT_AFTER),
  };
};

/** Ищет во всех разделах блокнота: каждое слово должно быть в заголовке или тексте. */
export const searchPages = (
  library: ILibrary,
  allPages: readonly INotePage[],
  sections: readonly ISectionView[],
  query: string,
): ISearchHit[] => {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const byId = new Map(sections.map((section) => [section.id, section]));

  const hits = sortPages(allPages, "updated").flatMap((page): ISearchHit[] => {
    const section = byId.get(getSectionId(page, library));
    const haystack = fold(`${page.title}\n${page.text}`);
    if (!section || !words.every((word) => haystack.includes(word))) return [];
    return [{ page, section, excerpt: getExcerpt(page.text, words) }];
  });
  const isInTitle = ({ page }: ISearchHit) => words.every((word) => fold(page.title).includes(word));
  return [...hits.filter(isInTitle), ...hits.filter((hit) => !isInTitle(hit))];
};
