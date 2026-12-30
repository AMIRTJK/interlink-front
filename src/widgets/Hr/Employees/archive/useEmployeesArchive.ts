import { useSyncExternalStore } from "react";
import { toast } from "@shared/lib/toast";
import type { IEmployee } from "../model";
import {
  addToArchive,
  getArchive,
  type IArchiveRecord,
  removeFromArchive,
  subscribeArchive,
} from "./archiveStorage";

/**
 * Архив уволенных. Временно лежит в этом браузере: у бэкенда есть только
 * удаление. С появлением API меняются этот хук и `archiveStorage`.
 */
export const useEmployeesArchive = () => {
  const archive = useSyncExternalStore(subscribeArchive, getArchive);

  return {
    archive,
    moveToArchive: (employee: IEmployee, record: IArchiveRecord) => {
      const isSaved = addToArchive(employee.id, record);
      if (isSaved) toast.success("Сотрудник перенесён в архив");
      return isSaved;
    },
    restore: (employee: IEmployee) => {
      if (removeFromArchive(employee.id)) toast.success("Сотрудник возвращён из архива");
    },
  };
};
