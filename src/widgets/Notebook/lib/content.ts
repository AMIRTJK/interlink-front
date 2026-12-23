import type { ILocalNote, IServerNote } from "../model";

export const UNTITLED = "Без названия";

/** Сервер обрезает пробелы по краям и пустой текст хранит как null. */
const normalizeText = (value: string | null | undefined): string =>
  (value ?? "").replace(/\r\n?/g, "\n").replace(/[ \t]+$/gm, "").trim();

export const isSameText = (
  first: string | null | undefined,
  second: string | null | undefined,
): boolean => normalizeText(first) === normalizeText(second);

/** Заголовок обязателен на сервере, поэтому пустой отправляем заглушкой. */
export const toServerTitle = (title: string): string =>
  title.replace(/\s+/g, " ").trim() || UNTITLED;

export const toFieldTitle = (title: string): string => (title === UNTITLED ? "" : title);

export type TContentSource =
  /** Оформления нет, показываем текст с сервера. */
  | "server"
  /** Сервер не менялся с последней синхронизации, показываем оформление. */
  | "local"
  /** В браузере остались правки, которые не дошли до сервера. */
  | "unsent"
  /** Текст на сервере изменили не здесь: показываем его, локальную версию храним. */
  | "superseded";

type TNoteContent = Pick<IServerNote, "title" | "description">;

export const isSameContent = (note: TNoteContent, title: string, text: string): boolean =>
  isSameText(note.description, text) && toServerTitle(note.title) === toServerTitle(title);

export const chooseContent = (
  note: TNoteContent | null,
  local: ILocalNote | undefined,
): TContentSource => {
  if (!local) return "server";

  if (local.isPending) {
    if (!note || local.noteId === null) return "unsent";
    if (isSameContent(note, local.serverTitle, local.serverText)) return "unsent";
    // Запрос дошёл, а подтверждение потерялось.
    return isSameContent(note, local.title, local.text) ? "local" : "superseded";
  }

  if (local.html === null) return "server";
  if (!note) return "local";
  return isSameText(note.description, local.serverText) || isSameText(note.description, local.text)
    ? "local"
    : "superseded";
};
