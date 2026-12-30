import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { useFolderLink } from "../useFolderLink";

interface IProps {
  employeeId: number;
  eyebrow: string;
  title: string;
  /** Номер, ФИО, дата — пустое пропускается. */
  details: string[];
  /** Чипы статуса рядом со сведениями. */
  chips?: ReactNode;
  actions?: ReactNode;
}

export const DocumentHeader = ({
  employeeId,
  eyebrow,
  title,
  details,
  chips,
  actions,
}: IProps) => {
  const folderLink = useFolderLink(employeeId);
  return (
    <header className="flex flex-col gap-4 xl:flex-row xl:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <Tooltip title="Вернуться в личное дело">
          <Link
            to={folderLink.to}
            state={folderLink.state}
            aria-label="Вернуться в личное дело"
            className="ui-glass-soft grid size-9 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white text-slate-600 outline-offset-2 outline-th-accent-500 transition-colors hover:text-th-accent-700 focus-visible:outline-2 dark:border-th-high dark:bg-th-raised dark:text-slate-300 dark:hover:text-th-accent-400"
          >
            <ArrowLeft size={16} aria-hidden />
          </Link>
        </Tooltip>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-th-accent-700 dark:text-th-accent-400">
            {eyebrow}
          </p>
          <h1 className="line-clamp-2 wrap-anywhere text-xl font-semibold leading-snug text-slate-800 sm:text-2xl dark:text-slate-100">
            {title}
          </h1>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="min-w-0 wrap-anywhere text-[13px] text-slate-600 dark:text-slate-300">
              {details.filter(Boolean).join(" · ")}
            </p>
            {chips}
          </div>
        </div>
      </div>
      {actions}
    </header>
  );
};
