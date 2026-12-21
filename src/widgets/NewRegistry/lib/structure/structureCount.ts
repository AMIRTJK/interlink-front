import { IStructureCountable } from "./types";

// Количество этапов структуры письма берём из самого реестра: бэкенд отдаёт
// structure_count (длина timeline из /structure) в каждом письме, поэтому до
// раскрытия аккордиона дополнительный запрос не нужен. Остальные ключи —
// поддержка старых ответов.
export const getStructureCount = (
  item?: IStructureCountable | null,
): number | undefined => {
  const value =
    item?.structure_count ??
    item?.events_count ??
    item?.timeline_count ??
    item?.history_count;

  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
};

export const estimateStructureCount = (
  item?: (IStructureCountable & { status?: string }) | null,
): number | undefined => {
  const count = getStructureCount(item);
  if (typeof count !== "number") return undefined;
  const isSentOrSigned =
    item?.status === "sent" ||
    item?.status === "signed" ||
    item?.status === "processed" ||
    item?.status === "registered";
  const hiddenCount = isSentOrSigned ? 2 : 1;
  return Math.max(1, count - hiddenCount);
};
