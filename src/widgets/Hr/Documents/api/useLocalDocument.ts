import { useQuery } from "@tanstack/react-query";
import { getDocument, getFileBlob, listVersions } from "../storage";
import { documentVersionsKey, LOCAL_QUERY_OPTIONS, localDocumentKey, localDocumentsKey } from "./keys";

/** `data === null` — документа нет. */
export const useLocalDocument = (id: string, isEnabled = true) =>
  useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: localDocumentKey(id),
    queryFn: () => getDocument(id),
    enabled: isEnabled,
  });

export const useDocumentVersions = (id: string) =>
  useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: documentVersionsKey(id),
    queryFn: () => listVersions(id),
  });

/** Содержимое файла; в кэше держим недолго, чтобы сканы не копились в памяти. */
export const useFileBlob = (fileId: string | null) =>
  useQuery({
    ...LOCAL_QUERY_OPTIONS,
    queryKey: [...localDocumentsKey(), "file", fileId],
    queryFn: () => getFileBlob(fileId ?? ""),
    enabled: fileId !== null,
    staleTime: Infinity,
    cacheTime: 60_000,
    refetchOnWindowFocus: false,
  });
