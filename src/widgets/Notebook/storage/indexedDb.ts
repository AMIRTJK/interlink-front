import { StorageError, toStorageError } from "./storageError";

const DB_VERSION = 1;

export type TStoreName = "notebooks" | "sections" | "notes" | "attachments";

export const ATTACHMENTS_BY_PAGE = "pageKey";

const createStores = (db: IDBDatabase) => {
  db.createObjectStore("notebooks", { keyPath: "id" });
  db.createObjectStore("sections", { keyPath: "id" });
  db.createObjectStore("notes", { keyPath: "key" });
  db.createObjectStore("attachments", { keyPath: "id" }).createIndex(
    ATTACHMENTS_BY_PAGE,
    "pageKey",
  );
};

export const toPromise = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const openDatabase = (name: string): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(name, DB_VERSION);
    let isAbandoned = false;
    request.onupgradeneeded = () => createStores(request.result);
    request.onsuccess = () => {
      if (isAbandoned) request.result.close();
      else resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      isAbandoned = true;
      reject(new StorageError("blocked"));
    };
  });

/** Соединение с базой одного пользователя: открывается при первом обращении. */
export class LocalDatabase {
  private readonly name: string;
  private connection: Promise<IDBDatabase> | null = null;

  constructor(name: string) {
    this.name = name;
  }

  private open(): Promise<IDBDatabase> {
    this.connection ??= openDatabase(this.name).then(
      (db) => {
        const reset = () => {
          this.connection = null;
        };
        db.onclose = reset;
        db.onversionchange = () => {
          db.close();
          reset();
        };
        return db;
      },
      (error: unknown) => {
        this.connection = null;
        throw error;
      },
    );
    return this.connection;
  }

  /**
   * Одна транзакция. Внутри `work` ждём только запросы этой же транзакции: на
   * любом другом ожидании браузер её закроет. Результат отдаём после фиксации —
   * нехватка места всплывает именно на ней.
   */
  async run<T>(
    stores: TStoreName[],
    mode: IDBTransactionMode,
    work: (transaction: IDBTransaction) => Promise<T>,
  ): Promise<T> {
    try {
      const db = await this.open();
      const transaction = db.transaction(stores, mode);
      const committed = new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error ?? new StorageError("unknown"));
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
          // Транзакция уже прервана самим браузером.
        }
        throw error;
      }
    } catch (error) {
      throw toStorageError(error);
    }
  }
}
