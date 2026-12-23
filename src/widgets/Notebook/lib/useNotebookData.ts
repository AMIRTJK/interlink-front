import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNotesApi } from "../api/useNotesApi";
import { DEFAULT_NOTEBOOK, type ILibrary } from "../model";
import type { INotebookService } from "../service/notebookService";
import { buildPages, type INewPage } from "./pages";

/** Без хранилища браузера блокнот работает на одном тексте с сервера. */
const FALLBACK_LIBRARY: ILibrary = { notebooks: [DEFAULT_NOTEBOOK], sections: [], notes: [] };

/** Заметки сервера, их локальная часть и состояние сохранения — одним набором. */
export const useNotebookData = (service: INotebookService, newPage: INewPage | null) => {
  const { autosave, repository, libraryKey } = service;
  const { list, hasData, isError, isFetching, refetch, api, remove } = useNotesApi();
  const { notes } = list;

  const libraryQuery = useQuery({
    queryKey: libraryKey,
    queryFn: () => repository.loadLibrary(),
    staleTime: Infinity,
    networkMode: "always",
    retry: false,
  });
  const snapshot = useSyncExternalStore(autosave.subscribe, autosave.getSnapshot);

  const library = libraryQuery.data ?? FALLBACK_LIBRARY;
  const isReady = hasData && !libraryQuery.isLoading;

  useEffect(() => {
    autosave.bindApi(api);
  }, [autosave, api]);

  useEffect(() => {
    if (isReady) void service.catchUp();
  }, [service, isReady]);

  useEffect(() => {
    service.followServer(notes);
  }, [service, notes]);

  const pages = useMemo(
    () => buildPages(notes, library.notes, snapshot.links, newPage),
    [notes, library.notes, snapshot.links, newPage],
  );

  return {
    library,
    pages,
    states: snapshot.states,
    isReady,
    /** Данные свежие: по ним можно поправить устаревший адрес. */
    isSettled: isReady && !isFetching && !libraryQuery.isFetching,
    isError: isError && !hasData,
    isRefetching: isFetching,
    storageError: libraryQuery.error instanceof Error ? libraryQuery.error.message : null,
    retryStorage: libraryQuery.refetch,
    refetch,
    remove,
  };
};
