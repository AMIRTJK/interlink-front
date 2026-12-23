import { useMemo } from "react";
import { ApiRoutes } from "@shared/api";
import { useGetQuery, useMutationQuery } from "@shared/lib";
import type { INoteForm } from "../model";
import { readNoteList } from "./noteList";

/** Об ошибках сообщает строка состояния страницы, поэтому тосты здесь выключены. */
const SILENT = { suppressSuccessToast: true, suppressErrorToast: true } as const;
// Без «always» запрос при `navigator.onLine === false` молча висит, хотя сервер
// в локальной сети доступен, а состояние остаётся «Сохранение…».
const ALWAYS = { networkMode: "always" } as const;

const LIST_OPTIONS = {
  staleTime: 60_000,
  refetchOnWindowFocus: true,
  networkMode: "always",
} as const;

export interface INoteUpdate extends INoteForm {
  id: number;
}

/** Запросы, которые автосохранение отправляет вне React. */
export interface INotesApi {
  create: (form: INoteForm) => Promise<unknown>;
  update: (form: INoteUpdate) => Promise<unknown>;
}

export const useNotesApi = () => {
  const { data, isLoading, isError, isFetching, refetch } = useGetQuery<undefined, unknown>({
    url: ApiRoutes.PERSONAL_TASKS,
    useToken: true,
    options: LIST_OPTIONS,
  });

  const { mutateAsync: create } = useMutationQuery<INoteForm, unknown, unknown>({
    url: ApiRoutes.PERSONAL_TASKS,
    method: "POST",
    messages: SILENT,
    queryOptions: ALWAYS,
  });

  const { mutateAsync: update } = useMutationQuery<INoteUpdate, unknown, unknown>({
    url: ({ id }) => `${ApiRoutes.PERSONAL_TASKS}/${id}`,
    method: "PUT",
    messages: SILENT,
    transformBody: ({ id: _id, ...form }) => form,
    queryOptions: ALWAYS,
  });

  const { mutateAsync: remove } = useMutationQuery<number, unknown, unknown>({
    url: (id) => `${ApiRoutes.PERSONAL_TASKS}/${id}`,
    method: "DELETE",
    messages: SILENT,
    transformBody: () => undefined,
    queryOptions: ALWAYS,
  });

  const list = useMemo(() => readNoteList(data), [data]);
  const api = useMemo<INotesApi>(() => ({ create, update }), [create, update]);

  return { list, hasData: data !== undefined, isLoading, isError, isFetching, refetch, api, remove };
};
