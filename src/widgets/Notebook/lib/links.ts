const EMAIL = /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/;
const HOST_WITH_PORT = /^[^\s/:]+:\d+(?:\/|$)/;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/** Адрес ссылки в пригодном виде или `null`, если схема не http, https или mailto. */
export const normalizeLink = (input: string): string | null => {
  const value = input.trim();
  if (!value || /\s/.test(value)) return null;
  if (EMAIL.test(value)) return `mailto:${value}`;
  if (/^mailto:/i.test(value)) return EMAIL.test(value.slice(7).split("?")[0] ?? "") ? value : null;

  const isBareHost = HOST_WITH_PORT.test(value) || !SCHEME.test(value);
  const address = isBareHost ? `https://${value.replace(/^\/+/, "")}` : value;
  try {
    const { protocol, hostname } = new URL(address);
    return (protocol === "http:" || protocol === "https:") && hostname ? address : null;
  } catch {
    return null;
  }
};
