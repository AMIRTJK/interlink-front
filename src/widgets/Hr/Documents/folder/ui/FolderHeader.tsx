import { ArrowLeft, Plus } from "lucide-react";
import { Link, type To } from "react-router-dom";
import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { TOOL_SURFACE_CLASS } from "../../../Employees/model";
import { PRIMARY_BUTTON_CLASS } from "../../../Settings/common";

interface IProps {
  registryLocation: To;
  /** Пусто, пока сотрудник не загружен. */
  onAdd?: () => void;
}

export const FolderHeader = ({ registryLocation, onAdd }: IProps) => (
  <header className="flex min-h-10 flex-wrap items-center justify-between gap-3">
    <div className="flex min-w-0 items-center gap-3">
      <Tooltip title="К реестру документов">
        <Link
          to={registryLocation}
          aria-label="К реестру документов"
          className={cn(
            TOOL_SURFACE_CLASS,
            "grid size-9 shrink-0 place-items-center outline-offset-2 outline-th-accent-500 transition-colors hover:text-th-accent-600 focus-visible:outline-2 dark:hover:text-th-accent-400",
          )}
        >
          <ArrowLeft size={16} aria-hidden />
        </Link>
      </Tooltip>
      <h1 className="min-w-0 text-lg font-semibold text-slate-800 sm:text-xl dark:text-slate-100">
        Документы сотрудника
      </h1>
    </div>
    {onAdd && (
      <button type="button" onClick={onAdd} aria-haspopup="dialog" className={PRIMARY_BUTTON_CLASS}>
        <Plus size={16} aria-hidden /> Добавить документ
      </button>
    )}
  </header>
);
