import * as storage from "../storage";
import { DOCUMENTS_KEY_ROOT } from "./keys";
import { useStorageRunner } from "./useStorageRunner";

/** Действия только кадровых документов; общие с приказами — в `useSheetMutations`. */
export const useDocumentMutations = () => {
  const { run, author, isPending } = useStorageRunner(DOCUMENTS_KEY_ROOT);
  return {
    author,
    isPending,
    createDocuments: (items: storage.INewDocument[], numberFormat: string) =>
      run(() => storage.createDocuments(items, numberFormat, author)),
    setExpiry: (id: string, expiresAt: string | null) =>
      run(() => storage.setExpiry(id, expiresAt), id),
    removeDocument: (id: string) => run(() => storage.documentsRepository.remove(id), id),
  };
};
