import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import * as storage from "../storage";
import { documentVersionsKey, localDocumentKey, localListKey } from "./keys";

const UNKNOWN_AUTHOR = "Неизвестный пользователь";

type TWithoutAuthor<T> = Omit<T, "author">;
type TStatusChange = TWithoutAuthor<Parameters<typeof storage.changeStatus>[2]>;

/**
 * Действия с документами временного хранилища. Ошибку показывает тост, вызов
 * отклоняется — экран сохраняет введённое. Тост об успехе — за экраном.
 */
export const useDocumentMutations = () => {
  const queryClient = useQueryClient();
  const { user } = useCurrentUser();
  const author = user?.full_name?.trim() || UNKNOWN_AUTHOR;

  const { mutateAsync, isPending } = useMutation({
    networkMode: "always",
    mutationFn: async ({ action, id }: { action: () => Promise<unknown>; id?: string }) => {
      await action();
      return id;
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : "Не удалось сохранить"),
    // И после ошибки: при конфликте экран должен увидеть свежие данные.
    onSettled: (_data, _error, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: localListKey() }),
        id && queryClient.invalidateQueries({ queryKey: localDocumentKey(id) }),
        id && queryClient.invalidateQueries({ queryKey: documentVersionsKey(id) }),
      ]),
  });

  const run = async <T>(action: () => Promise<T>, id?: string): Promise<T> => {
    const box: { value?: T } = {};
    await mutateAsync({
      id,
      action: async () => {
        box.value = await action();
      },
    });
    return box.value as T;
  };

  return {
    author,
    isPending,
    createDocuments: (items: storage.INewDocument[], numberFormat: string) =>
      run(() => storage.createDocuments(items, numberFormat, author)),
    saveContent: (id: string, revision: number, content: Parameters<typeof storage.saveContent>[2]) =>
      run(() => storage.saveContent(id, revision, content, author), id),
    changeStatus: (id: string, revision: number, change: TStatusChange) =>
      run(() => storage.changeStatus(id, revision, { ...change, author }), id),
    setExpiry: (id: string, expiresAt: string | null) =>
      run(() => storage.setExpiry(id, expiresAt), id),
    addFile: (id: string, file: File) => run(() => storage.addFile(id, file), id),
    removeFile: (id: string, fileId: string) => run(() => storage.removeFile(id, fileId), id),
    removeDocument: (id: string) => run(() => storage.removeDocument(id), id),
  };
};
