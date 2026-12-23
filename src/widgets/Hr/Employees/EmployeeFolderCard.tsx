import { Building2, Copy, Mail, Pencil, Phone, Trash2 } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { IEmployee, copyLogin } from "./model";
import { Avatar, StatusChip } from "./parts";
import "./folder-card.css";

interface IProps {
  employee: IEmployee;
  onOpen: (e: IEmployee) => void;
  onEdit: (e: IEmployee) => void;
  onDelete: (id: number) => void;
  onDuplicate: (e: IEmployee) => void;
}

const DIVIDER_CLASS = "mt-2 border-t border-slate-400/40 pt-2 dark:border-white/10";

const ICON_CLASS = "shrink-0 text-slate-500 dark:text-slate-400";

const ACTION_CLASS =
  "flex h-7 cursor-pointer items-center gap-1 rounded-md bg-slate-50/90 px-2.5 text-[11.5px] outline-th-accent-500 ring-1 ring-inset ring-slate-400/45 transition-colors hover:bg-white focus-visible:outline-2 dark:bg-th-higher/50 dark:ring-white/10 dark:hover:bg-th-higher";

const COPY_BUTTON_CLASS =
  "-mr-1 ml-auto shrink-0 cursor-pointer rounded p-1 text-slate-500 outline-th-accent-500 transition-colors hover:text-th-accent-600 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-th-accent-400";

export const EmployeeFolderCard = ({ employee, onOpen, onEdit, onDelete, onDuplicate }: IProps) => (
  <article className="hr-folder" onClick={() => onOpen(employee)}>
    <div className="hr-folder__back" aria-hidden>
      <span className="hr-folder__tab" />
    </div>
    <div className="hr-folder__sheet" aria-hidden />

    <div className="hr-folder__front">
      <div className="flex items-center gap-4">
        <Avatar
          e={employee}
          size={90}
          rounded="rounded-[26px]"
          className="border border-slate-50 text-2xl dark:border-white/15"
        />
        <div className="min-w-0 flex-1">
          {/* Без своего обработчика: нажатие, в том числе Enter, всплывает к карточке. */}
          <button
            type="button"
            className="block max-w-full cursor-pointer rounded text-left text-[15px] font-semibold leading-5 text-slate-800 outline-th-accent-500 focus-visible:outline-2 dark:text-slate-100"
          >
            <span className="line-clamp-2 break-words">{employee.fullName}</span>
          </button>
          <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
            {employee.position}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <Building2 size={13} className={ICON_CLASS} />
            <span className="truncate">{employee.department}</span>
          </p>
        </div>
      </div>

      <div className="mt-2 flex h-5">
        <StatusChip
          status={employee.status}
          className="gap-1 rounded-[7px] px-[9px] text-[10.5px] font-semibold ring-1 ring-inset ring-current/20"
        />
      </div>

      <div className={cn(DIVIDER_CLASS, "space-y-1.5 text-xs text-slate-600 dark:text-slate-300")}>
        <p className="flex h-5 items-center gap-[7px]">
          <Mail size={13} className={ICON_CLASS} />
          <span className="truncate">{employee.email || "—"}</span>
        </p>
        <div className="flex h-5 items-center gap-[7px]">
          <Phone size={13} className={ICON_CLASS} />
          <span className="truncate">{employee.phone || "—"}</span>
          {employee.phone && (
            <Tooltip title="Копировать логин">
              <button
                type="button"
                onClick={(ev) => copyLogin(employee.phone, ev)}
                className={COPY_BUTTON_CLASS}
                aria-label="Копировать логин"
              >
                <Copy size={13} />
              </button>
            </Tooltip>
          )}
        </div>
      </div>

      <div
        className={cn(DIVIDER_CLASS, "flex cursor-default items-center gap-2 pb-0.5 pt-2.5")}
        onClick={(ev) => ev.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onEdit(employee)}
          className={cn(ACTION_CLASS, "text-slate-700 dark:text-slate-200")}
        >
          <Pencil size={13} /> Изменить
        </button>
        <button
          type="button"
          onClick={() => onDelete(employee.id)}
          className={cn(ACTION_CLASS, "text-rose-700 dark:text-rose-400")}
        >
          <Trash2 size={13} /> Удалить
        </button>
        <Tooltip title="Дублировать">
          <button
            type="button"
            onClick={() => onDuplicate(employee)}
            className={COPY_BUTTON_CLASS}
            aria-label="Дублировать"
          >
            <Copy size={13} />
          </button>
        </Tooltip>
      </div>
    </div>
  </article>
);
