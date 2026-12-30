import dayjs from "dayjs";
import { tokenControl } from "@shared/lib";
import type { IBlank } from "../../Settings/blanks/model";
import { createId } from "../../Settings/common/createId";
import type { TRequisiteValues } from "../../Settings/organization/requisitesContext";
import { COUNTER_TOKEN, YEAR_TOKEN } from "../../Settings/rules/model";
import {
  type IDocumentContent,
  type IDocumentFile,
  type IDocumentVersion,
  type ISheetRecord,
  STATUS_TRANSITIONS,
  type TDocumentStatus,
} from "../model";
import { BY_DOCUMENT, DocumentStorageError, runTransaction, toPromise, type TStore } from "./database";

interface IStoredFile {
  id: string;
  documentId: string;
  blob: Blob;
}

export interface IStatusChange {
  status: TDocumentStatus;
  author: string;
  reason?: string;
  signer?: string;
  signedOn?: string;
  /** Бланк листа: при подписании сохраняется вместе с документом. */
  blank?: IBlank | null;
  /** Реквизиты организации на этом бланке. */
  requisites?: TRequisiteValues | null;
}

const COUNTER_DIGITS = 3;

export const now = () => new Date().toISOString();

/** Поля нового листа, одинаковые у документа и приказа. */
export const createSheetFields = () => ({
  id: createId(),
  createdAt: now(),
  updatedAt: now(),
  blankSnapshot: null,
  history: [],
  files: [],
  revision: 1,
});

const getOwn = <T>(transaction: IDBTransaction, store: "files" | "versions", documentId: string) =>
  toPromise(
    transaction.objectStore(store).index(BY_DOCUMENT).getAll(documentId) as IDBRequest<T[]>,
  );

/** Счётчик только растёт, поэтому номер удалённого документа никому не достаётся. */
export const createNumber = async (transaction: IDBTransaction, format: string) => {
  const store = transaction.objectStore("counters");
  const year = String(dayjs().year());
  const saved = (await toPromise(store.get(year))) as { value: number } | undefined;
  const value = (saved?.value ?? 0) + 1;
  await toPromise(store.put({ id: year, value }));
  return format
    .replaceAll(YEAR_TOKEN, year)
    .replaceAll(COUNTER_TOKEN, String(value).padStart(COUNTER_DIGITS, "0"));
};

export const addVersion = async (
  transaction: IDBTransaction,
  documentId: string,
  content: IDocumentContent,
  author: string,
) => {
  const versions = await getOwn<IDocumentVersion>(transaction, "versions", documentId);
  const version: IDocumentVersion = {
    id: createId(),
    documentId,
    index: Math.max(0, ...versions.map(({ index }) => index)) + 1,
    savedAt: now(),
    author,
    content,
  };
  await toPromise(transaction.objectStore("versions").add(version));
};

/** У подписанного и аннулированного документа файлы не удаляются. */
export const canRemoveFiles = ({ status }: Pick<ISheetRecord, "status">) =>
  status === null || status === "draft";

/** Удалить можно только то, что ещё не отправляли на подписание. */
export const canRemoveDocument = ({ status, history }: ISheetRecord) =>
  status === null || (status === "draft" && history.length === 0);

/**
 * Хранилище листов в браузере. Своя база у каждого раздела и у каждой учётной
 * записи: на общем компьютере чужие документы не видны.
 */
export const createSheetRepository = <T extends ISheetRecord>(prefix: string) => {
  const run = <R>(
    stores: TStore[],
    mode: IDBTransactionMode,
    work: (transaction: IDBTransaction) => Promise<R>,
  ) => runTransaction(`${prefix}-${tokenControl.getUserId() ?? "guest"}`, stores, mode, work);

  /** Читает запись, меняет и пишет обратно в одной транзакции. */
  const update = async (
    transaction: IDBTransaction,
    id: string,
    change: (record: T) => Partial<T>,
  ): Promise<T> => {
    const store = transaction.objectStore("documents");
    const current = (await toPromise(store.get(id))) as T | undefined;
    if (!current) throw new DocumentStorageError("missing");
    const next: T = {
      ...current,
      ...change(current),
      updatedAt: now(),
      revision: current.revision + 1,
    };
    await toPromise(store.put(next));
    return next;
  };

  /** Правка полей, которых общий код не знает: срок документа, исполнение приказа. */
  const patch = (id: string, change: (record: T) => Partial<T>) =>
    run(["documents"], "readwrite", (transaction) => update(transaction, id, change));

  const patchSheet = (change: Partial<ISheetRecord>) =>
    // TypeScript не выводит, что поля общего листа есть у любого T.
    change as unknown as Partial<T>;

  return {
    run,
    patch,

    list: () =>
      run(["documents"], "readonly", (transaction) =>
        toPromise(transaction.objectStore("documents").getAll() as IDBRequest<T[]>),
      ),

    /** `null` — такой записи нет. */
    get: (id: string) =>
      run(["documents"], "readonly", async (transaction) => {
        const store = transaction.objectStore("documents");
        return ((await toPromise(store.get(id))) as T | undefined) ?? null;
      }),

    /** Сохраняет текст новой версией. `revision` — та, с которой начали правку. */
    saveContent: (id: string, revision: number, content: IDocumentContent, author: string) =>
      run(["documents", "versions"], "readwrite", async (transaction) => {
        const next = await update(transaction, id, (current) => {
          if (current.status !== "draft") throw new DocumentStorageError("locked");
          if (current.revision !== revision) throw new DocumentStorageError("conflict");
          return patchSheet({ content });
        });
        await addVersion(transaction, id, content, author);
        return next;
      }),

    changeStatus: (id: string, revision: number, change: IStatusChange) =>
      patch(id, (current) => {
        const { status, author, reason = "", signer, signedOn } = change;
        if (current.revision !== revision) throw new DocumentStorageError("conflict");
        if (!current.status || !STATUS_TRANSITIONS[current.status].includes(status)) {
          throw new DocumentStorageError("locked");
        }
        const event = { id: createId(), status, at: now(), author, reason, signer, signedOn };
        return patchSheet({
          status,
          history: [...current.history, event],
          ...(status === "signed" && {
            blankSnapshot: change.blank ?? null,
            requisitesSnapshot: change.requisites ?? null,
          }),
        });
      }),

    addFile: (documentId: string, file: File) =>
      run(["documents", "files"], "readwrite", async (transaction) => {
        const meta: IDocumentFile = {
          id: createId(),
          name: file.name,
          mime: file.type,
          size: file.size,
          addedAt: now(),
        };
        const stored: IStoredFile = { id: meta.id, documentId, blob: file };
        const next = await update(transaction, documentId, (current) => {
          if (current.status === "cancelled") throw new DocumentStorageError("locked");
          return patchSheet({ files: [...current.files, meta] });
        });
        await toPromise(transaction.objectStore("files").add(stored));
        return next;
      }),

    removeFile: (documentId: string, fileId: string) =>
      run(["documents", "files"], "readwrite", async (transaction) => {
        const next = await update(transaction, documentId, (current) => {
          if (!canRemoveFiles(current)) throw new DocumentStorageError("locked");
          return patchSheet({ files: current.files.filter(({ id }) => id !== fileId) });
        });
        await toPromise(transaction.objectStore("files").delete(fileId));
        return next;
      }),

    getFileBlob: (fileId: string) =>
      run(["files"], "readonly", async (transaction) => {
        const stored = (await toPromise(transaction.objectStore("files").get(fileId))) as
          | IStoredFile
          | undefined;
        if (!stored) throw new DocumentStorageError("missing");
        return stored.blob;
      }),

    /** Новые версии — первыми. */
    listVersions: (documentId: string) =>
      run(["versions"], "readonly", async (transaction) => {
        const versions = await getOwn<IDocumentVersion>(transaction, "versions", documentId);
        return versions.sort((a, b) => b.index - a.index);
      }),

    remove: (id: string) =>
      run(["documents", "files", "versions"], "readwrite", async (transaction) => {
        const store = transaction.objectStore("documents");
        const current = (await toPromise(store.get(id))) as T | undefined;
        if (!current) return;
        if (!canRemoveDocument(current)) throw new DocumentStorageError("locked");
        for (const name of ["files", "versions"] as const) {
          const owned = await getOwn<{ id: string }>(transaction, name, id);
          for (const item of owned) await toPromise(transaction.objectStore(name).delete(item.id));
        }
        await toPromise(store.delete(id));
      }),
  };
};
