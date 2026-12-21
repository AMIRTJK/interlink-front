export const getInitials = (fullName?: string | null): string => {
  if (!fullName) return "—";
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter((p) => p && p !== ".");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return "—";
};

export const formatDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("ru-RU") : "—";

export const formatTime = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

export const formatDateTime = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const dateStr = d.toLocaleDateString("ru-RU");
  const timeStr = d.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${dateStr} ${timeStr}`;
};

export const formatVersionLabel = (
  version?: string | number | null,
): string => {
  if (version === null || version === undefined) return "";
  const str = String(version).trim();
  if (!str) return "";
  if (/^версия\s*/i.test(str)) {
    return str.replace(/^версия\s*/i, "Версия ");
  }
  const cleaned = str.replace(/^v\.?\s*/i, "").trim();
  return cleaned ? `Версия ${cleaned}` : "Версия";
};

export const pluralizeDocuments = (count: number): string => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod100 >= 11 && mod100 <= 19) return "писем";
  if (mod10 === 1) return "письмо";
  if (mod10 >= 2 && mod10 <= 4) return "письма";
  return "писем";
};
