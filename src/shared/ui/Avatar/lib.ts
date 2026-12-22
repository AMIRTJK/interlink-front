const API_HOST = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export const resolvePhotoUrl = (raw?: string | null): string => {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  const clean = trimmed.replace(/^\/+/, "");
  if (clean.startsWith("storage/")) {
    return `${API_HOST}/${clean}`;
  }
  if (clean.startsWith("user-photos/")) {
    return `${API_HOST}/storage/${clean}`;
  }
  return `${API_HOST}/${clean}`;
};

// До w-8 (32px) включительно инициалы фиксированные, иначе они не помещаются.
const MAX_SMALL_AVATAR_WIDTH = 8;

/**
 * Класс размера инициалов: у маленьких аватаров всегда 10px, у больших размер
 * текста берётся из внешнего className.
 */
export const getInitialsSizeClass = (className?: string): string => {
  const width = className?.match(/(?:^|\s)w-(\d+(?:\.\d+)?)!?(?=\s|$)/)?.[1];
  return Number(width ?? 0) > MAX_SMALL_AVATAR_WIDTH ? "" : "text-[10px]!";
};
