import { tokenControl } from "@shared/lib";

export const DOCUMENTS_KEY_ROOT = "hr-local-documents";

/** Ключи с учётной записью: после смены пользователя чужой кэш не покажется. */
export const getSheetKeys = (root: string) => {
  const all = [root, tokenControl.getUserId()];
  return {
    list: [...all, "list"],
    record: (id: string) => [...all, "document", id],
    versions: (id: string) => [...all, "versions", id],
    file: (id: string | null) => [...all, "file", id],
  };
};

/** Хранилище в браузере: сеть ему не нужна, а соседняя вкладка могла его изменить. */
export const LOCAL_QUERY_OPTIONS = {
  networkMode: "always",
  retry: false,
  staleTime: 0,
  refetchOnWindowFocus: true,
} as const;
