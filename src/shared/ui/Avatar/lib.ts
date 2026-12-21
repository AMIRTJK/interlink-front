const API_HOST = (
  (typeof import.meta !== "undefined" &&
    (import.meta as any).env?.VITE_API_URL) ||
  ""
).replace(/\/+$/, "");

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
