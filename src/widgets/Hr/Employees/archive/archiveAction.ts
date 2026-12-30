import { Archive, ArchiveRestore } from "lucide-react";
import { ARCHIVED_STATUS, type IEmployee } from "../model";

export const isArchived = ({ status }: IEmployee) => status === ARCHIVED_STATUS;

/** Одна кнопка на оба случая: уволенного она возвращает, остальных убирает. */
export const getArchiveAction = (employee: IEmployee) =>
  isArchived(employee)
    ? { label: "Вернуть", hint: "Вернуть из архива", Icon: ArchiveRestore }
    : { label: "В архив", hint: "Уволить и перенести в архив", Icon: Archive };
