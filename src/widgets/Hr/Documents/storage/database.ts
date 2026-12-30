export type TStorageErrorKind = "quota" | "unavailable" | "conflict" | "locked" | "applied" | "missing" | "unknown";

const ERROR_TEXTS: Record<TStorageErrorKind, string> = {
  quota: "В браузере не хватает места. Удалите лишние файлы и попробуйте снова.",
  unavailable: "Браузер не разрешает хранить документы. Проверьте, не открыто ли приватное окно.",
  conflict: "Это уже изменили в другой вкладке. Обновите страницу, чтобы увидеть свежую версию.",
  locked: "В этом статусе изменения уже невозможны.",
  applied: "Приказ уже применён к карточке сотрудника.",
  missing: "Запись не найдена. Возможно, её удалили.",
  unknown: "Не удалось сохранить. Попробуйте ещё раз.",
};

export class DocumentStorageError extends Error {
  readonly kind: TStorageErrorKind;

  constructor(kind: TStorageErrorKind) {
    super(ERROR_TEXTS[kind]);
    this.name = "DocumentStorageError";
    this.kind = kind;
  }
}

const UNAVAILABLE_NAMES = new Set(["SecurityError", "InvalidStateError", "ReferenceError", "TypeError"]);

const toStorageError = (error: unknown) => {
  if (error instanceof DocumentStorageError) return error;
  console.error("Хранилище кадровых документов", error);
  const name = error instanceof Error || error instanceof DOMException ? error.name : "";
  if (name === "QuotaExceededError") return new DocumentStorageError("quota");
  return new DocumentStorageError(UNAVAILABLE_NAMES.has(name) ? "unavailable" : "unknown");
};

const DB_VERSION = 1;
export const BY_DOCUMENT = "documentId";
export type TStore = "documents" | "files" | "versions" | "counters";

const createStores = (db: IDBDatabase) => {
  db.createObjectStore("documents", { keyPath: "id" });
  db.createObjectStore("files", { keyPath: "id" }).createIndex(BY_DOCUMENT, BY_DOCUMENT);
  db.createObjectStore("versions", { keyPath: "id" }).createIndex(BY_DOCUMENT, BY_DOCUMENT);
  db.createObjectStore("counters", { keyPath: "id" });
};

export const toPromise = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const open = (name: string): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(name, DB_VERSION);
    request.onupgradeneeded = () => createStores(request.result);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

/**
 * Одна транзакция: выполняется целиком или никак. Внутри `work` ждём только её же
 * запросы — на любом другом ожидании браузер её закроет. Результат отдаём после
 * фиксации: нехватка места всплывает именно на ней.
 */
export const runTransaction = async <T>(
  name: string,
  stores: TStore[],
  mode: IDBTransactionMode,
  work: (transaction: IDBTransaction) => Promise<T>,
): Promise<T> => {
  try {
    const db = await open(name);
    try {
      const transaction = db.transaction(stores, mode);
      const committed = new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error ?? new DocumentStorageError("unknown"));
      });
      committed.catch(() => undefined);
      try {
        const result = await work(transaction);
        await committed;
        return result;
      } catch (error) {
        try {
          transaction.abort();
        } catch {
          // Транзакцию уже прервал сам браузер.
        }
        throw error;
      }
    } finally {
      db.close();
    }
  } catch (error) {
    throw toStorageError(error);
  }
};
