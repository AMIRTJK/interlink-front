import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@shared/lib";
import { toast } from "@shared/lib/toast";
import { getSheetKeys } from "./keys";

const UNKNOWN_AUTHOR = "Неизвестный пользователь";

/**
 * Запись во временное хранилище: ошибку показывает тост, вызов отклоняется —
 * экран сохраняет введённое. Тост об успехе — за экраном.
 */
export const useStorageRunner = (keyRoot: string) => {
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
    onSettled: (_data, _error, { id }) => {
      const keys = getSheetKeys(keyRoot);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: keys.list }),
        id && queryClient.invalidateQueries({ queryKey: keys.record(id) }),
        id && queryClient.invalidateQueries({ queryKey: keys.versions(id) }),
      ]);
    },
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

  return { run, author, isPending };
};
