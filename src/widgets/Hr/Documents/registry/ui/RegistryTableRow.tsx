import type { MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { cn } from "@shared/lib";
import { formatDate } from "../../../EmployeePage/lib";
import { ARCHIVED_STATUS } from "../../../Employees/model";
import { Avatar, StatusChip } from "../../../Employees/parts";
import { formatDocumentsCount } from "../../lib";
import { getFolderPath } from "../../paths";
import type { ISelectedRow } from "../model";
import { COLUMN_VISIBILITY, DEPARTMENT_UNDER_NAME_CLASS } from "./columns";
import { DeadlineNote } from "./DeadlineNote";
import { DocumentChips } from "./DocumentChips";

interface IProps {
  row: ISelectedRow;
  listSearch: string;
  isIncomplete: boolean;
}

const CELL_CLASS = "px-3 py-1.5";

export const RegistryTableRow = ({ row, listSearch, isIncomplete }: IProps) => {
  const navigate = useNavigate();
  const { employee, documents, deadlineCounts, updatedAt } = row;
  const path = getFolderPath(employee.id);
  const state = { listSearch };
  const emptyText = isIncomplete ? "Не загрузились" : "Документов нет";

  // Нажатие на саму ссылку она обрабатывает сама, в том числе с Ctrl и Shift.
  const handleLinkClick = (event: MouseEvent) => event.stopPropagation();

  return (
    <tr
      onClick={() => navigate(path, { state })}
      className="h-[52px] cursor-pointer border-t border-zinc-200 transition-colors hover:bg-th-accent-50/60 dark:border-th-high/60 dark:hover:bg-th-high/40"
    >
      <td className={CELL_CLASS}>
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar e={employee} size={36} rounded="rounded-xl" />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <Link
                to={path}
                state={state}
                onClick={handleLinkClick}
                className="block min-w-0 truncate rounded text-sm font-medium text-slate-800 outline-th-accent-500 hover:text-th-accent-700 focus-visible:outline-2 dark:text-slate-100 dark:hover:text-th-accent-300"
              >
                {employee.fullName}
              </Link>
              {employee.status === ARCHIVED_STATUS && (
                <StatusChip
                  status={employee.status}
                  className="shrink-0 whitespace-nowrap text-[10.5px] ring-1 ring-inset ring-current/20"
                />
              )}
            </div>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {employee.position}
              <span className={DEPARTMENT_UNDER_NAME_CLASS}> · {employee.department}</span>
            </p>
          </div>
        </div>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.department)}>
        <span className="block truncate">{employee.department}</span>
      </td>
      <td className={CELL_CLASS}>
        <span
          className={cn(
            "block truncate",
            documents.length > 0
              ? "font-semibold text-slate-800 dark:text-slate-100"
              : "text-slate-500 dark:text-slate-400",
          )}
        >
          {documents.length > 0 ? formatDocumentsCount(documents.length) : emptyText}
        </span>
        <DeadlineNote counts={deadlineCounts} />
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.recent)}>
        {documents.length > 0 ? <DocumentChips row={row} /> : "—"}
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.updatedAt, "whitespace-nowrap tabular-nums")}>
        {formatDate(updatedAt)}
      </td>
      <td className="hidden pr-3 text-slate-400 @min-[460px]:table-cell">
        <ChevronRight size={16} className="ml-auto" aria-hidden />
      </td>
    </tr>
  );
};
