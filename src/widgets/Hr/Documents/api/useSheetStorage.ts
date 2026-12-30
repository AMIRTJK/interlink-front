import { useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import type { IDocumentContent } from "../model";
import type { IStatusChange } from "../storage";
import { SheetStoreContext } from "../store";
import { getSheetKeys, LOCAL_QUERY_OPTIONS } from "./keys";
import { useStorageRunner } from "./useStorageRunner";

/** Действия с листом того раздела, в котором открыт экран. */
export const useSheetMutations = () => {
  const { repository, keyRoot } = useContext(SheetStoreContext);
  const { run, author, isPending } = useStorageRunner(keyRoot);
  return {
    isPending,
    saveContent: (id: string, revision: number, content: IDocumentContent) =>
      run(() => repository.saveContent(id, revision, content, author), id),
    changeStatus: (id: string, revision: number, change: Omit<IStatusChange, "author">) =>
      run(() => repository.changeStatus(id, revision, { ...change, author }), id),
    addFile: (id: string, file: File) => run(() => repository.addFile(id, file), id),
    removeFile: (id: string, fileId: string) => run(() => repository.removeFile(id, fileId), id),
  };
};

export const useDocumentVersions = (id: string) => {
  const { repository, keyRoot } = useContext(SheetStoreContext);
  return useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: getSheetKeys(keyRoot).versions(id),
    queryFn: () => repository.listVersions(id),
  });
};

/** Содержимое файла; в кэше держим недолго, чтобы сканы не копились в памяти. */
export const useFileBlob = (fileId: string | null) => {
  const { repository, keyRoot } = useContext(SheetStoreContext);
  return useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: getSheetKeys(keyRoot).file(fileId),
    queryFn: () => repository.getFileBlob(fileId ?? ""),
    enabled: fileId !== null,
    staleTime: Infinity,
    cacheTime: 60_000,
    refetchOnWindowFocus: false,
  });
};
