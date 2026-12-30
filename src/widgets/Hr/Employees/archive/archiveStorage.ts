import { toast } from "@shared/lib/toast";

export interface IArchiveRecord {
  /** Дата увольнения, `YYYY-MM-DD`. */
  date: string;
  reason: string;
  comment: string;
}

export type TArchive = Readonly<Record<string, IArchiveRecord>>;

const STORAGE_KEY = "hr_employees_archive";
const EMPTY_ARCHIVE: TArchive = {};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const toText = (value: unknown) => (typeof value === "string" ? value : "");

const read = (): TArchive => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    if (!isRecord(parsed)) return EMPTY_ARCHIVE;
    return Object.fromEntries(
      Object.entries(parsed).flatMap(([id, value]) =>
        isRecord(value)
          ? [[id, { date: toText(value.date), reason: toText(value.reason), comment: toText(value.comment) }]]
          : [],
      ),
    );
  } catch {
    return EMPTY_ARCHIVE;
  }
};

/** Снимок обязан быть одним и тем же объектом, пока данные не изменились. */
let snapshot: TArchive | null = null;
const listeners = new Set<() => void>();

const refresh = () => {
  snapshot = null;
  listeners.forEach((listener) => listener());
};

const handleStorage = (event: StorageEvent) => {
  if (event.key === STORAGE_KEY || event.key === null) refresh();
};

export const getArchive = (): TArchive => (snapshot ??= read());

export const subscribeArchive = (listener: () => void) => {
  if (listeners.size === 0) window.addEventListener("storage", handleStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", handleStorage);
  };
};

const write = (next: TArchive): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (error) {
    console.error("Не удалось записать архив сотрудников", error);
    toast.error("Не удалось сохранить: в браузере не хватает места.");
    return false;
  }
  refresh();
  return true;
};

export const addToArchive = (id: number, record: IArchiveRecord) =>
  write({ ...read(), [id]: record });

export const removeFromArchive = (id: number) => {
  const { [id]: _removed, ...rest } = read();
  return write(rest);
};
