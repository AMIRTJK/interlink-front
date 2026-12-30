import dayjs from "dayjs";
import { tokenControl } from "@shared/lib";
import type { IBlank } from "../../Settings/blanks/model";
import type { TRequisiteValues } from "../../Settings/organization/requisitesContext";
import { createId } from "../../Settings/common/createId";
import { COUNTER_TOKEN, YEAR_TOKEN } from "../../Settings/rules/model";
import {
  type IDocumentContent,
  type IDocumentFile,
  type IDocumentVersion,
  type ILocalDocument,
  STATUS_TRANSITIONS,
  type TDocumentFormat,
  type TDocumentStatus,
} from "../model";
import { BY_DOCUMENT, DocumentStorageError, runTransaction, toPromise, type TStore } from "./database";

interface IStoredFile {
  id: string;
  documentId: string;
  blob: Blob;
}

export interface INewDocument {
  employeeId: number;
  typeId: string;
  title: string;
  format: TDocumentFormat;
  /** Текст листа с уже подставленным номером; у сканов не вызывается. */
  buildContent: (number: string) => IDocumentContent;
}

const COUNTER_DIGITS = 3;

/** У каждой учётной записи своя база: на общем компьютере чужие документы не видны. */
const getName = () => `interlink-hr-documents-${tokenControl.getUserId() ?? "guest"}`;

const run = <T>(
  stores: TStore[],
  mode: IDBTransactionMode,
  work: (transaction: IDBTransaction) => Promise<T>,
) => runTransaction(getName(), stores, mode, work);

const now = () => new Date().toISOString();

const getOwn = <T>(transaction: IDBTransaction, store: "files" | "versions", documentId: string) =>
  toPromise(
    transaction.objectStore(store).index(BY_DOCUMENT).getAll(documentId) as IDBRequest<T[]>,
  );

/** Читает документ, меняет и пишет обратно в одной транзакции. */
const update = async (
  transaction: IDBTransaction,
  id: string,
  change: (document: ILocalDocument) => Partial<ILocalDocument>,
): Promise<ILocalDocument> => {
  const store = transaction.objectStore("documents");
  const current = (await toPromise(store.get(id))) as ILocalDocument | undefined;
  if (!current) throw new DocumentStorageError("missing");
  const next: ILocalDocument = {
    ...current,
    ...change(current),
    updatedAt: now(),
    revision: current.revision + 1,
  };
  await toPromise(store.put(next));
  return next;
};

export const listDocuments = () =>
  run(["documents"], "readonly", (transaction) =>
    toPromise(transaction.objectStore("documents").getAll() as IDBRequest<ILocalDocument[]>),
  );

/** `null` — такого документа нет. */
export const getDocument = (id: string) =>
  run(["documents"], "readonly", async (transaction) => {
    const store = transaction.objectStore("documents");
    return ((await toPromise(store.get(id))) as ILocalDocument | undefined) ?? null;
  });

/** Счётчик только растёт, поэтому номер удалённого документа никому не достаётся. */
const createNumber = async (transaction: IDBTransaction, format: string) => {
  const store = transaction.objectStore("counters");
  const year = String(dayjs().year());
  const saved = (await toPromise(store.get(year))) as { value: number } | undefined;
  const value = (saved?.value ?? 0) + 1;
  await toPromise(store.put({ id: year, value }));
  return format
    .replaceAll(YEAR_TOKEN, year)
    .replaceAll(COUNTER_TOKEN, String(value).padStart(COUNTER_DIGITS, "0"));
};

/** Создаёт все документы или ни одного. */
export const createDocuments = (items: INewDocument[], numberFormat: string, author: string) =>
  run(["documents", "versions", "counters"], "readwrite", async (transaction) => {
    const created: ILocalDocument[] = [];
    for (const { buildContent, ...item } of items) {
      const isSheet = item.format === "a4";
      const number = isSheet ? await createNumber(transaction, numberFormat) : "";
      const content = isSheet ? buildContent(number) : null;
      const document: ILocalDocument = {
        ...item,
        id: createId(),
        number,
        status: isSheet ? "draft" : null,
        createdAt: now(),
        updatedAt: now(),
        expiresAt: null,
        content,
        blankSnapshot: null,
        history: [],
        files: [],
        revision: 1,
      };
      await toPromise(transaction.objectStore("documents").add(document));
      if (content) await addVersion(transaction, document.id, content, author);
      created.push(document);
    }
    return created;
  });

const addVersion = async (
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

/** Сохраняет текст новой версией. `revision` — та, с которой начали правку. */
export const saveContent = (
  id: string,
  revision: number,
  content: IDocumentContent,
  author: string,
) =>
  run(["documents", "versions"], "readwrite", async (transaction) => {
    const next = await update(transaction, id, (current) => {
      if (current.status !== "draft") throw new DocumentStorageError("locked");
      if (current.revision !== revision) throw new DocumentStorageError("conflict");
      return { content };
    });
    await addVersion(transaction, id, content, author);
    return next;
  });

interface IStatusChange {
  status: TDocumentStatus;
  author: string;
  reason?: string;
  /** Бланк листа: при подписании сохраняется вместе с документом. */
  blank?: IBlank | null;
  /** Реквизиты организации на этом бланке. */
  requisites?: TRequisiteValues | null;
}

export const changeStatus = (
  id: string,
  revision: number,
  { status, author, reason = "", blank = null, requisites = null }: IStatusChange,
) =>
  run(["documents"], "readwrite", (transaction) =>
    update(transaction, id, (current) => {
      if (current.revision !== revision) throw new DocumentStorageError("conflict");
      if (!current.status || !STATUS_TRANSITIONS[current.status].includes(status)) {
        throw new DocumentStorageError("locked");
      }
      return {
        status,
        blankSnapshot: status === "signed" ? blank : current.blankSnapshot,
        requisitesSnapshot: status === "signed" ? requisites : current.requisitesSnapshot,
        history: [...current.history, { id: createId(), status, at: now(), author, reason }],
      };
    }),
  );

export const setExpiry = (id: string, expiresAt: string | null) =>
  run(["documents"], "readwrite", (transaction) =>
    update(transaction, id, (current) => {
      if (current.status === "cancelled") throw new DocumentStorageError("locked");
      return { expiresAt };
    }),
  );

export const addFile = (documentId: string, file: File) =>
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
      return { files: [...current.files, meta] };
    });
    await toPromise(transaction.objectStore("files").add(stored));
    return next;
  });

/** У подписанного и аннулированного документа файлы не удаляются. */
export const canRemoveFiles = ({ status }: Pick<ILocalDocument, "status">) =>
  status === null || status === "draft";

export const removeFile = (documentId: string, fileId: string) =>
  run(["documents", "files"], "readwrite", async (transaction) => {
    const next = await update(transaction, documentId, (current) => {
      if (!canRemoveFiles(current)) throw new DocumentStorageError("locked");
      return { files: current.files.filter(({ id }) => id !== fileId) };
    });
    await toPromise(transaction.objectStore("files").delete(fileId));
    return next;
  });

export const getFileBlob = (fileId: string) =>
  run(["files"], "readonly", async (transaction) => {
    const stored = (await toPromise(transaction.objectStore("files").get(fileId))) as
      | IStoredFile
      | undefined;
    if (!stored) throw new DocumentStorageError("missing");
    return stored.blob;
  });

/** Новые версии — первыми. */
export const listVersions = (documentId: string) =>
  run(["versions"], "readonly", async (transaction) => {
    const versions = await getOwn<IDocumentVersion>(transaction, "versions", documentId);
    return versions.sort((a, b) => b.index - a.index);
  });

/** Удалить можно только то, что ещё не отправляли на подписание. */
export const canRemoveDocument = ({ status, history }: ILocalDocument) =>
  status === null || (status === "draft" && history.length === 0);

export const removeDocument = (id: string) =>
  run(["documents", "files", "versions"], "readwrite", async (transaction) => {
    const store = transaction.objectStore("documents");
    const current = (await toPromise(store.get(id))) as ILocalDocument | undefined;
    if (!current) return;
    if (!canRemoveDocument(current)) throw new DocumentStorageError("locked");
    for (const name of ["files", "versions"] as const) {
      const owned = await getOwn<{ id: string }>(transaction, name, id);
      for (const item of owned) await toPromise(transaction.objectStore(name).delete(item.id));
    }
    await toPromise(store.delete(id));
  });
