import { useQueryClient } from "@tanstack/react-query";
import { ApiRoutes } from "@shared/api";
import { useMutationQuery } from "@shared/lib";
import type { IUserEntry } from "../model";

interface IBulkRequest {
  organization_id?: number;
  entries: IUserEntry[];
}

/** Сохраняет отметки пачкой и ждёт свежий табель. false — на экране нужны прежние отметки. */
export const useSaveEntries = (organizationId?: number) => {
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutationQuery<IBulkRequest>({
    url: ApiRoutes.UPDATE_TIMESHEET_BULK,
    method: "PUT",
    messages: { suppressSuccessToast: true, error: "Не удалось сохранить отметки" },
  });

  return (entries: IUserEntry[]): Promise<boolean> =>
    mutateAsync({
      ...(organizationId ? { organization_id: organizationId } : {}),
      entries,
    }).then(
      () => queryClient.invalidateQueries([ApiRoutes.GET_TIMESHEET]).then(() => true),
      () => false,
    );
};
