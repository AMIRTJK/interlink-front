import type { FormInstance } from "antd";
import { useMutationQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { CORRESPONDENCE_INVALIDATE_KEYS } from "@shared/config";

interface IParams {
  isInternal: boolean;
  form: FormInstance;
  onCloseModal: () => void;
  refetchFolders: () => void;
  onFolderDeleted: (folderId: number) => void;
}

/** Создание, переименование и удаление пользовательских папок сайдбара. */
export const useSidebarFolderMutations = ({
  isInternal,
  form,
  onCloseModal,
  refetchFolders,
  onFolderDeleted,
}: IParams) => {
  const { mutate: createFolder } = useMutationQuery({
    url: isInternal ? ApiRoutes.CREATE_INTERNAL_FOLDER : ApiRoutes.CREATE_FOLDER,
    method: "POST",
    messages: {
      onSuccessCb: () => {
        onCloseModal();
        form.resetFields();
        refetchFolders();
      },
    },
  });

  const { mutate: updateFolder } = useMutationQuery<{
    id: number;
    name: string;
  }>({
    url: (data) =>
      (isInternal ? ApiRoutes.UPDATE_INTERNAL_FOLDER : ApiRoutes.UPDATE_FOLDER).replace(
        ":id",
        String(data.id),
      ),
    method: "PATCH",
    messages: {
      onSuccessCb: () => {
        onCloseModal();
        form.resetFields();
        refetchFolders();
      },
    },
  });

  const { mutate: deleteFolder } = useMutationQuery<{ id: number }>({
    url: (data) =>
      (isInternal ? ApiRoutes.DELETE_INTERNAL_FOLDER : ApiRoutes.DELETE_FOLDER).replace(
        ":id",
        String(data.id),
      ),
    method: "DELETE",
    messages: {
      // Письма из удалённой папки уходят в другие списки — их кэш тоже сбрасываем.
      invalidate: CORRESPONDENCE_INVALIDATE_KEYS,
    },
    queryOptions: {
      onSuccess: (_data, variables) => {
        refetchFolders();
        onFolderDeleted(variables.id);
      },
    },
  });

  return { createFolder, updateFolder, deleteFolder };
};
