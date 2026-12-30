import { NoBackendNote } from "../../common";
import type { IArchiveRecord } from "../../Employees/archive";
import { formatDate } from "../lib";

/** Сведения об увольнении под шапкой сотрудника из архива. */
export const ArchiveNote = ({ record }: { record: IArchiveRecord }) => (
  <NoBackendNote>
    Сотрудник в архиве с {formatDate(record.date)}. Причина: {record.reason.toLowerCase()}.
    {record.comment && ` ${record.comment}`} Запись хранится только в этом браузере.
  </NoBackendNote>
);
