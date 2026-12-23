import axios from "axios";
import { resolveMutationErrorMessage } from "@shared/api";
import {
  fetchNote,
  fetchNotes,
  getCachedNotes,
  readNote,
} from "../api/noteList";
import type { INotesApi } from "../api/useNotesApi";
import { isSameContent } from "../lib/content";
import { createId } from "../lib/createId";
import {
  NEW_NOTE_FIELDS,
  SERVER_CHECK_TTL_MS,
  type ICreationAttempt,
  type INoteCreation,
  type IServerNote,
  type TServerProblemKind,
} from "../model";
import type { ICreationClaim, LocalRepository } from "../storage/localRepository";
import { PROBLEM_TEXTS } from "../texts";

/** Отличает эту вкладку от остальных, когда они делят один черновик. */
const TAB_ID = createId();

const HTTP_NOT_FOUND = 404;
const HTTP_LOCKED = 423;
const HTTP_TOO_MANY = 429;
const HTTP_SERVER_ERROR = 500;

export class NoteSyncError extends Error {
  readonly kind: TServerProblemKind;
  /** Есть смысл повторить самим: сбой связи, а не отказ сервера. */
  readonly isTransient: boolean;

  constructor(kind: TServerProblemKind, message: string, isTransient = false) {
    super(message);
    this.name = "NoteSyncError";
    this.kind = kind;
    this.isTransient = isTransient;
  }
}

const getStatus = (error: unknown): number | undefined =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

export const isNotFound = (error: unknown): boolean => getStatus(error) === HTTP_NOT_FOUND;

/** Сервер ответил отказом, то есть заметка точно не создана. */
const isRejected = (error: unknown): boolean => {
  const status = getStatus(error);
  return status !== undefined && status < HTTP_SERVER_ERROR;
};

export const toSyncError = (error: unknown): NoteSyncError => {
  if (error instanceof NoteSyncError) return error;
  if (axios.isCancel(error)) return new NoteSyncError("failed", PROBLEM_TEXTS.sessionPaused, true);
  if (isNotFound(error)) return new NoteSyncError("missing", PROBLEM_TEXTS.missing);
  const status = getStatus(error);
  const isTransient =
    axios.isAxiosError(error) &&
    (status === undefined ||
      status >= HTTP_SERVER_ERROR ||
      status === HTTP_LOCKED ||
      status === HTTP_TOO_MANY);
  return new NoteSyncError("failed", resolveMutationErrorMessage(error), isTransient);
};

interface INoteContent {
  title: string;
  description: string;
}

/** Состояние синхронизации страницы, которым владеет автосохранение. */
export interface ISyncTarget {
  key: string;
  noteId: number | null;
  /** Заметка, на которой основаны правки. */
  note: IServerNote | null;
  checkedAt: number;
  /** Память о попытке создания на случай, когда хранилище браузера недоступно. */
  creation: INoteCreation | null;
}

/**
 * Актуальная заметка перед записью. PUT перезаписывает её целиком и версию не
 * проверяет, поэтому чужие правки и свежие статус, срок и метки узнаём заранее.
 */
const getFreshNote = async (
  target: ISyncTarget,
  noteId: number,
  content: INoteContent,
): Promise<IServerNote> => {
  const isRecent = Date.now() - target.checkedAt < SERVER_CHECK_TTL_MS;
  if (target.note && isRecent) return target.note;

  const fresh = await fetchNote(noteId);
  if (!fresh) throw new NoteSyncError("failed", PROBLEM_TEXTS.noId, true);
  const base = target.note;
  const isForeign =
    base !== null &&
    !isSameContent(fresh, base.title, base.description ?? "") &&
    !isSameContent(fresh, content.title, content.description);
  if (isForeign) throw new NoteSyncError("conflict", PROBLEM_TEXTS.conflict);
  return fresh;
};

export const updateNote = async (
  target: ISyncTarget,
  noteId: number,
  content: INoteContent,
  api: INotesApi,
): Promise<IServerNote> => {
  const note = await getFreshNote(target, noteId, content);
  const response = await api.update({
    id: noteId,
    // «Просрочена» вычисляет сервер, исходный статус лежит в base_status.
    status: note.status === "overdue" ? (note.base_status ?? note.status) : note.status,
    priority: note.priority,
    due_date: note.due_date ?? "",
    tags: note.tags ?? [],
    ...content,
  });
  return { ...note, ...content, updated_at: new Date().toISOString(), ...readNote(response) };
};

const findCreated = async ({ afterId, title, text }: ICreationAttempt) =>
  (await fetchNotes()).find((note) => note.id > afterId && isSameContent(note, title, text)) ??
  null;

export const createNote = async (
  target: ISyncTarget,
  content: INoteContent,
  api: INotesApi,
  repository: LocalRepository,
): Promise<IServerNote> => {
  const attempt: ICreationAttempt = {
    afterId: Math.max(0, ...getCachedNotes().map(({ id }) => id)),
    title: content.title,
    text: content.description,
  };
  const claim = await repository
    .claimCreation(target.key, TAB_ID, attempt)
    .catch((): ICreationClaim => ({
      isBusy: false,
      previous: target.creation,
      createdId: null,
    }));
  if (claim.isBusy) throw new NoteSyncError("failed", PROBLEM_TEXTS.busy, true);
  if (claim.createdId !== null) {
    const existing = await fetchNote(claim.createdId);
    target.noteId = claim.createdId;
    target.note = existing;
    if (existing && isSameContent(existing, content.title, content.description)) return existing;
    throw new NoteSyncError("conflict", PROBLEM_TEXTS.conflict);
  }

  if (claim.previous) {
    // Прошлый POST остался без ответа: если заметка появилась, дописываем её.
    const created = await findCreated(claim.previous);
    if (created) {
      target.note = created;
      target.checkedAt = Date.now();
      return isSameContent(created, content.title, content.description)
        ? created
        : updateNote(target, created.id, content, api);
    }
    attempt.afterId = claim.previous.afterId;
  }

  target.creation = { ...attempt, owner: TAB_ID, claimedAt: Date.now() };
  await repository.patchNote(target.key, { creation: target.creation }).catch(() => undefined);
  try {
    const response = readNote(await api.create({ ...NEW_NOTE_FIELDS, ...content }));
    if (response) {
      const now = new Date().toISOString();
      const dates = { created_at: now, updated_at: now };
      // Ответ мог прийти без части полей, основу берём из того, что отправили.
      return { ...NEW_NOTE_FIELDS, ...content, ...dates, ...response };
    }
    const created = await findCreated(attempt);
    if (!created) throw new NoteSyncError("failed", PROBLEM_TEXTS.noId, true);
    return created;
  } catch (error) {
    if (isRejected(error)) {
      target.creation = null;
      await repository.patchNote(target.key, { creation: null }).catch(() => undefined);
    }
    throw error;
  }
};
