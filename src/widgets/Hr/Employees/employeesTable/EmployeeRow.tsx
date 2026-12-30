import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import { cn } from "@shared/lib";
import { AppRoutes } from "@shared/config";
import { copyText } from "../../common/copyText";
import { copyLogin, formatLoginForCopy, type IEmployee } from "../model";
import { Avatar, StatusChip } from "../parts";
import {
  COLUMN_VISIBILITY,
  ORGANIZATION_UNDER_DEPARTMENT_CLASS,
  POSITION_UNDER_NAME_CLASS,
} from "./columns";
import { CopyableValue } from "./CopyableValue";
import { RowActions } from "./RowActions";

export interface IEmployeeRowActions {
  onEdit: (e: IEmployee) => void;
  onArchive: (e: IEmployee) => void;
  onOpenPage: (e: IEmployee) => void;
  onQuickView: (e: IEmployee) => void;
}

interface IProps extends IEmployeeRowActions {
  employee: IEmployee;
}

const CELL_CLASS = "px-3 py-1.5";

const formatHireDate = (date: string) => {
  const parsed = dayjs(date);
  return date && parsed.isValid() ? parsed.format("DD.MM.YYYY") : "—";
};

const copyEmail = (email: string, event: MouseEvent) => {
  event.stopPropagation();
  void copyText(email, "Почта скопирована");
};

export const EmployeeRow = ({ employee, onEdit, onArchive, onOpenPage, onQuickView }: IProps) => {
  const { email, phone } = employee;
  const login = employee.raw.phone;

  // Обычное нажатие идёт через onOpenPage: он передаёт адрес списка для возврата.
  // С Ctrl/Shift/⌘ ссылка работает сама и открывает новую вкладку.
  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpenPage(employee);
  };

  return (
    <tr
      onClick={() => onOpenPage(employee)}
      className="h-12 cursor-pointer border-t border-zinc-200 transition-colors hover:bg-th-accent-50/60 dark:border-th-high/60 dark:hover:bg-th-high/40"
    >
      <td className={CELL_CLASS}>
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar e={employee} size={32} rounded="rounded-lg" />
          <div className="min-w-0 flex-1">
            <Link
              to={AppRoutes.HR_EMPLOYEE.replace(":id", String(employee.id))}
              onClick={handleLinkClick}
              className="block w-fit max-w-full truncate rounded text-sm font-medium text-slate-800 outline-th-accent-500 hover:text-th-accent-700 focus-visible:outline-2 dark:text-slate-100 dark:hover:text-th-accent-300"
            >
              {employee.fullName}
            </Link>
            <p
              className={cn(
                "truncate text-xs text-slate-500 dark:text-slate-400",
                POSITION_UNDER_NAME_CLASS,
              )}
            >
              {employee.position}
            </p>
          </div>
        </div>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.position)}>
        <span className="block truncate">{employee.position}</span>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.department)}>
        <span className="block truncate">{employee.department}</span>
        <span
          className={cn(
            "block truncate text-xs text-slate-500 dark:text-slate-400",
            ORGANIZATION_UNDER_DEPARTMENT_CLASS,
          )}
        >
          {employee.organization}
        </span>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.organization)}>
        <span className="block truncate">{employee.organization}</span>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.status)}>
        <div className="flex">
          <StatusChip
            status={employee.status}
            className="max-w-full truncate ring-1 ring-inset ring-current/20"
          />
        </div>
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.hireDate, "whitespace-nowrap tabular-nums")}>
        {formatHireDate(employee.hireDate)}
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.email)}>
        <CopyableValue
          value={email}
          copyLabel="Копировать почту"
          onCopy={email ? (event) => copyEmail(email, event) : undefined}
        />
      </td>
      <td className={cn(CELL_CLASS, COLUMN_VISIBILITY.phone)}>
        {/* Логин — личный номер учётной записи, он может отличаться от рабочего телефона. */}
        <CopyableValue
          value={phone}
          copyLabel={`Копировать логин ${formatLoginForCopy(login)}`}
          onCopy={login ? (event) => copyLogin(login, event) : undefined}
        />
      </td>
      <td
        className="cursor-default py-1.5 pl-1 pr-3"
        onClick={(event) => event.stopPropagation()}
      >
        <RowActions
          employee={employee}
          onQuickView={onQuickView}
          onEdit={onEdit}
          onArchive={onArchive}
        />
      </td>
    </tr>
  );
};
