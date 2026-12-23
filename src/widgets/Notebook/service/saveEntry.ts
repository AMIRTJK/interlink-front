import { toServerTitle } from "../lib/content";
import { isBlankHtml } from "../lib/text";
import type { INoteDraft, ISaveState, IServerProblem } from "../model";
import type { ISyncTarget } from "./noteSync";

/** Всё, что автосохранение помнит об одной странице. */
export interface ISaveEntry extends ISyncTarget {
  sectionId: string | null;
  createdAt: number;
  /** Снимает содержимое с открытого редактора; `null`, когда страница закрыта. */
  read: (() => INoteDraft) | null;
  /** В редакторе есть правки, которых нет в `draft`. */
  isTouched: boolean;
  touchedAt: number;
  /** Снятые правки, которые ещё не подтвердил сервер. */
  draft: INoteDraft | null;
  timer: ReturnType<typeof setTimeout> | null;
  saving: Promise<void> | null;
  localError: string | null;
  problem: IServerProblem | null;
}

export const createEntry = (key: string, sectionId: string | null): ISaveEntry => ({
  key,
  sectionId,
  createdAt: Date.now(),
  noteId: null,
  note: null,
  checkedAt: 0,
  creation: null,
  read: null,
  isTouched: false,
  touchedAt: 0,
  draft: null,
  timer: null,
  saving: null,
  localError: null,
  problem: null,
});

export const isUnsaved = (entry: ISaveEntry): boolean => entry.isTouched || entry.draft !== null;

/** Свежие правки: снимаем их с редактора, только когда они действительно нужны. */
export const takeDraft = (entry: ISaveEntry): INoteDraft | null => {
  if (entry.isTouched && entry.read) {
    entry.draft = entry.read();
    entry.isTouched = false;
  }
  return entry.draft;
};

export const isBlankDraft = (draft: INoteDraft): boolean =>
  !draft.title.trim() && isBlankHtml(draft.html);

/** Конфликт и удалённая заметка ждут решения пользователя, сами их не повторяем. */
export const isWaitingForUser = (entry: ISaveEntry): boolean =>
  entry.problem !== null && entry.problem.kind !== "failed";

export const toSaveState = (entry: ISaveEntry): ISaveState => ({
  isUnsaved: isUnsaved(entry),
  isSaving: entry.saving !== null,
  title: toServerTitle(entry.draft?.title ?? entry.note?.title ?? ""),
  localError: entry.localError,
  serverProblem: entry.problem,
});
