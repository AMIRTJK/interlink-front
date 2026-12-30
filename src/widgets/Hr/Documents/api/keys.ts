import { tokenControl } from "@shared/lib";

const ROOT = "hr-local-documents";

/** Ключ с учётной записью: после смены пользователя чужой кэш не покажется. */
export const localDocumentsKey = () => [ROOT, tokenControl.getUserId()];
export const localDocumentKey = (id: string) => [...localDocumentsKey(), "document", id];
export const documentVersionsKey = (id: string) => [...localDocumentsKey(), "versions", id];
export const localListKey = () => [...localDocumentsKey(), "list"];

/** Хранилище в браузере: сеть ему не нужна, а соседняя вкладка могла его изменить. */
export const LOCAL_QUERY_OPTIONS = {
  networkMode: "always",
  retry: false,
  staleTime: 0,
  refetchOnWindowFocus: true,
} as const;
