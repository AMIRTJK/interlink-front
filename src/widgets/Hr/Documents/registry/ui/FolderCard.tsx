import { Link } from "react-router-dom";
import { ChevronRight, FolderOpen } from "lucide-react";
import { cn } from "@shared/lib";
import { formatDate } from "../../../EmployeePage/lib";
import { ARCHIVED_STATUS } from "../../../Employees/model";
import { Avatar, StatusChip } from "../../../Employees/parts";
import { formatDocumentsCount } from "../../lib";
import { DOCUMENT_STATUS_META } from "../../model";
import { getFolderPath } from "../../paths";
import { type ISelectedRow, STATUS_COUNT_LABELS, STATUS_COUNT_ORDER } from "../model";
import { DeadlineNote } from "./DeadlineNote";
import { DocumentChips } from "./DocumentChips";
import "../../../Employees/folder-card.css";

interface IProps {
  row: ISelectedRow;
  /** Адрес реестра с отбором: личное дело вернёт к нему. */
  listSearch: string;
  /** Часть документов не загрузилась: пустая папка может быть не пустой. */
  isIncomplete: boolean;
}

const PILL_CLASS =
  "rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-th-higher/60 dark:text-slate-100";

const EmptyFolder = ({ isIncomplete }: Pick<IProps, "isIncomplete">) => (
  <div className="mt-3 flex flex-1 items-center gap-2.5 border-t border-slate-400/35 pt-3 text-slate-600 dark:border-white/10 dark:text-slate-300">
    <FolderOpen size={20} strokeWidth={1.5} className="shrink-0" aria-hidden />
    <div className="min-w-0 text-xs leading-5">
      <p className="text-[13px] font-medium">
        {isIncomplete ? "Документы не загрузились" : "Документов нет"}
      </p>
      <p>
        {isIncomplete
          ? "Повторите загрузку над списком."
          : "Откройте папку, чтобы добавить первый."}
      </p>
    </div>
  </div>
);

const FolderContent = ({ row }: Pick<IProps, "row">) => {
  const { documents, statusCounts, deadlineCounts, updatedAt } = row;
  const statuses = STATUS_COUNT_ORDER.filter(
    (status) => status !== "cancelled" || statusCounts.cancelled > 0,
  );
  return (
    <>
      <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className={PILL_CLASS}>{formatDocumentsCount(documents.length)}</span>
        <DeadlineNote counts={deadlineCounts} />
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-slate-600 dark:text-slate-300">
        {statuses.map((status) => (
          <li key={status} className="flex items-center gap-1.5 whitespace-nowrap tabular-nums">
            <span
              className={cn("size-1.5 rounded-full", DOCUMENT_STATUS_META[status].dot)}
              aria-hidden
            />
            {STATUS_COUNT_LABELS[status]} {statusCounts[status]}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-3">
        <div className="border-t border-slate-400/35 pt-3 dark:border-white/10">
          <DocumentChips row={row} />
          <p className="mt-2 text-[11.5px] tabular-nums text-slate-600 dark:text-slate-400">
            {updatedAt ? `Изменено ${formatDate(updatedAt)}` : "Дата изменения неизвестна"}
          </p>
        </div>
      </div>
    </>
  );
};

/** Папка сотрудника: вся карточка — одна ссылка на его дело. */
export const FolderCard = ({ row, listSearch, isIncomplete }: IProps) => {
  const { employee, documents } = row;
  return (
    <Link
      to={getFolderPath(employee.id)}
      state={{ listSearch }}
      className="hr-folder group block rounded-2xl text-slate-800 outline-offset-4 outline-th-accent-500 focus-visible:outline-2 dark:text-slate-100"
    >
      <div className="hr-folder__body">
        <span className="hr-folder__back" aria-hidden />
        <span className="hr-folder__tab" aria-hidden />
        <span className="hr-folder__sheet" aria-hidden />

        <div className="hr-folder__front">
          <div className="flex items-start gap-3">
            <Avatar
              e={employee}
              size={60}
              rounded="rounded-2xl"
              className="border-2 border-white text-lg dark:border-white/15"
            />
            <div className="min-w-0 flex-1 pt-1">
              <p className="line-clamp-2 break-words text-[15px] font-semibold leading-5 transition-colors group-hover:text-th-accent-700 dark:group-hover:text-th-accent-300">
                {employee.fullName}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
                {employee.position}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-400">
                {employee.department}
              </p>
              {employee.status === ARCHIVED_STATUS && (
                <StatusChip
                  status={employee.status}
                  className="mt-1.5 ring-1 ring-inset ring-current/20"
                />
              )}
            </div>
            <ChevronRight
              size={18}
              className="mt-5 shrink-0 text-slate-500 dark:text-slate-400"
              aria-hidden
            />
          </div>

          {documents.length === 0 ? (
            <EmptyFolder isIncomplete={isIncomplete} />
          ) : (
            <FolderContent row={row} />
          )}
        </div>
      </div>
    </Link>
  );
};
