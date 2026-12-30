import type { MouseEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Building2, Copy, Eye, Mail, Pencil, Phone } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { AppRoutes } from "@shared/config";
import { copyText } from "../common/copyText";
import { type IEmployee, copyLogin } from "./model";
import { getArchiveAction } from "./archive";
import { Avatar, StatusChip } from "./parts";
import "./folder-card.css";

interface IProps {
  employee: IEmployee;
  onOpenPage: (e: IEmployee) => void;
  onQuickView: (e: IEmployee) => void;
  onEdit: (e: IEmployee) => void;
  onArchive: (e: IEmployee) => void;
  onDuplicate: (e: IEmployee) => void;
}

const DIVIDER_CLASS = "border-t border-slate-400/35 dark:border-white/10";

const ICON_CLASS = "shrink-0 text-slate-500 dark:text-slate-400";

const ACTION_CLASS =
  "flex h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center gap-[5px] whitespace-nowrap rounded-lg border border-slate-300/70 bg-white px-[7px] text-[11.5px] font-medium outline-th-accent-500 transition-colors hover:bg-slate-50 focus-visible:outline-2 dark:border-white/10 dark:bg-th-higher/50 dark:hover:bg-th-higher";

// Ряд действий всегда в одну строку. Ширина карточки: до 334px «Изменить» и
// «В архив» — иконки, до 376px сокращается «Быстрый просмотр», шире — всё целиком.
const LABEL_CLASS = "hidden @min-[334px]:inline";
const QUICK_FULL_CLASS = "@min-[334px]:hidden @min-[376px]:inline";
const QUICK_SHORT_CLASS = "hidden @min-[334px]:inline @min-[376px]:hidden";

const copyEmail = (email: string, event: MouseEvent) => {
  event.stopPropagation();
  void copyText(email, "Почта скопирована");
};

interface IContactRowProps {
  icon: ReactNode;
  value: string;
  copyLabel: string;
  onCopy: (event: MouseEvent) => void;
}

const ContactRow = ({ icon, value, copyLabel, onCopy }: IContactRowProps) => (
  <div className="flex h-[26px] items-center gap-2">
    {icon}
    <span className="min-w-0 flex-1 truncate">{value || "—"}</span>
    {value && (
      <Tooltip title={copyLabel}>
        <button
          type="button"
          onClick={onCopy}
          aria-label={copyLabel}
          className="-mr-1 grid size-6 shrink-0 cursor-pointer place-items-center rounded-md text-slate-500 outline-th-accent-500 transition-colors hover:text-th-accent-600 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-th-accent-400"
        >
          <Copy size={13} />
        </button>
      </Tooltip>
    )}
  </div>
);

export const EmployeeFolderCard = ({
  employee,
  onOpenPage,
  onQuickView,
  onEdit,
  onArchive,
  onDuplicate,
}: IProps) => {
  const { label: archiveLabel, hint: archiveHint, Icon: ArchiveIcon } = getArchiveAction(employee);
  const workplace =
    employee.organization === "—" ? employee.department : employee.organization;

  // Обычное нажатие идёт через onOpenPage: он передаёт адрес списка для возврата.
  // С Ctrl/Shift/⌘ ссылка работает сама и открывает новую вкладку.
  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onOpenPage(employee);
  };

  return (
    <article className="hr-folder @container" onClick={() => onOpenPage(employee)}>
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
              <Link
                to={AppRoutes.HR_EMPLOYEE.replace(":id", String(employee.id))}
                onClick={handleLinkClick}
                className="block w-fit max-w-full rounded text-[15px] font-semibold leading-5 text-slate-800 outline-th-accent-500 focus-visible:outline-2 dark:text-slate-100"
              >
                <span className="line-clamp-2 break-words">{employee.fullName}</span>
              </Link>
              <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
                {employee.position}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                <Building2 size={13} className={ICON_CLASS} aria-hidden />
                <span className="truncate">{workplace}</span>
              </p>
            </div>
          </div>

          <div className="mt-2 flex h-5">
            <StatusChip
              status={employee.status}
              className="max-w-full truncate text-[10.5px] font-semibold ring-1 ring-inset ring-current/20"
            />
          </div>

          <div
            className={cn(
              DIVIDER_CLASS,
              "mt-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300",
            )}
          >
            <ContactRow
              icon={<Mail size={13} className={ICON_CLASS} aria-hidden />}
              value={employee.email}
              copyLabel="Копировать почту"
              onCopy={(event) => copyEmail(employee.email, event)}
            />
            <ContactRow
              icon={<Phone size={13} className={ICON_CLASS} aria-hidden />}
              value={employee.phone}
              copyLabel="Копировать логин"
              onCopy={(event) => copyLogin(employee.phone, event)}
            />
          </div>

          <div
            className={cn(DIVIDER_CLASS, "mt-auto flex cursor-default items-center gap-1.5 pt-2.5")}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onQuickView(employee)}
              aria-label="Быстрый просмотр"
              className={cn(ACTION_CLASS, "text-th-accent-600 dark:text-th-accent-300")}
            >
              <Eye size={13} aria-hidden />
              <span className={QUICK_FULL_CLASS}>Быстрый просмотр</span>
              <span className={QUICK_SHORT_CLASS}>Просмотр</span>
            </button>
            <Tooltip title="Изменить данные">
              <button
                type="button"
                onClick={() => onEdit(employee)}
                aria-label="Изменить"
                className={cn(ACTION_CLASS, "text-slate-700 dark:text-slate-200")}
              >
                <Pencil size={13} aria-hidden />
                <span className={LABEL_CLASS}>Изменить</span>
              </button>
            </Tooltip>
            <Tooltip title={archiveHint}>
              <button
                type="button"
                onClick={() => onArchive(employee)}
                aria-label={archiveHint}
                className={cn(ACTION_CLASS, "text-amber-700 dark:text-amber-400")}
              >
                <ArchiveIcon size={13} aria-hidden />
                <span className={LABEL_CLASS}>{archiveLabel}</span>
              </button>
            </Tooltip>
            <Tooltip title="Дублировать">
              <button
                type="button"
                onClick={() => onDuplicate(employee)}
                aria-label="Дублировать"
                className={cn(ACTION_CLASS, "ml-auto text-slate-600 dark:text-slate-300")}
              >
                <Copy size={13} aria-hidden />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </article>
  );
};
