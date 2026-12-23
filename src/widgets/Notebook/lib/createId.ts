/** `crypto.randomUUID` недоступен на серверах без https, а `getRandomValues` есть везде. */
export const createId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

export const createDraftKey = (): string => `draft-${createId()}`;
