import { ApiRoutes, _axios, unwrapApiEnvelope } from "@shared/api";
import { queryClient } from "@shared/lib";
import type { IServerNote } from "../model";

const LOAD_ERROR = "Не удалось загрузить заметки";

/** Ключ, под которым список держит `useGetQuery`: он общий с реестром заметок. */
const LIST_KEY = [ApiRoutes.PERSONAL_TASKS, undefined, true] as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isServerNote = (value: unknown): value is IServerNote =>
  isRecord(value) && typeof value.id === "number" && typeof value.title === "string";

export interface INoteList {
  notes: IServerNote[];
  /** Пришли все заметки, а не первая страница списка. */
  isComplete: boolean;
}

export const readNoteList = (raw: unknown): INoteList => {
  const page = isRecord(raw) && isRecord(raw.data) ? raw.data : raw;
  if (!isRecord(page) || !Array.isArray(page.data)) return { notes: [], isComplete: false };
  const lastPage = Number(page.last_page ?? 1);
  return { notes: page.data.filter(isServerNote), isComplete: lastPage <= 1 };
};

export const readNote = (raw: unknown): IServerNote | null => (isServerNote(raw) ? raw : null);

export const getCachedList = (): INoteList => readNoteList(queryClient.getQueryData(LIST_KEY));

export const getCachedNotes = (): IServerNote[] => getCachedList().notes;

export const getCachedNote = (id: number): IServerNote | null =>
  getCachedNotes().find((note) => note.id === id) ?? null;

export const fetchNote = async (id: number): Promise<IServerNote | null> => {
  const { data } = await _axios.get<unknown>(
    ApiRoutes.PERSONAL_TASKS_BY_ID.replace(":id", String(id)),
  );
  return readNote(unwrapApiEnvelope<unknown>(data, LOAD_ERROR));
};

export const fetchNotes = async (): Promise<IServerNote[]> => {
  const { data } = await _axios.get<unknown>(ApiRoutes.PERSONAL_TASKS);
  return readNoteList(data).notes;
};

export const refreshNoteList = (): Promise<void> =>
  // Скрытая вкладка обновит список, когда к ней вернутся.
  queryClient.invalidateQueries({
    queryKey: LIST_KEY,
    refetchType: document.hidden ? "none" : "active",
  });

const updateCache = async (update: (notes: IServerNote[]) => IServerNote[]) => {
  const isRefetching = queryClient.isFetching({ queryKey: LIST_KEY }) > 0;
  // Ответ, запрошенный до записи, вернул бы в список старый текст.
  if (isRefetching) await queryClient.cancelQueries({ queryKey: LIST_KEY });

  queryClient.setQueryData<unknown>(LIST_KEY, (raw: unknown) => {
    if (!isRecord(raw)) return raw;
    if (Array.isArray(raw.data)) return { ...raw, data: update(raw.data.filter(isServerNote)) };
    if (!isRecord(raw.data) || !Array.isArray(raw.data.data)) return raw;
    return { ...raw, data: { ...raw.data, data: update(raw.data.data.filter(isServerNote)) } };
  });

  // Поиск реестра и аналитика перечитаются при открытии: дёргать их на каждое
  // автосохранение незачем.
  void queryClient.invalidateQueries({
    queryKey: [ApiRoutes.PERSONAL_TASKS],
    refetchType: isRefetching ? "active" : "none",
  });
  void queryClient.invalidateQueries({
    queryKey: [ApiRoutes.PERSONAL_ANALYTICS],
    refetchType: "none",
  });
};

export const putNoteToCache = (note: IServerNote): Promise<void> =>
  updateCache((notes) =>
    notes.some(({ id }) => id === note.id)
      ? notes.map((item) => (item.id === note.id ? note : item))
      : [note, ...notes],
  );

export const removeNoteFromCache = (noteId: number): Promise<void> =>
  updateCache((notes) => notes.filter(({ id }) => id !== noteId));
