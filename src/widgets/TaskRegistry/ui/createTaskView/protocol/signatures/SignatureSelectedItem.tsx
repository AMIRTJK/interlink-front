import { X } from "lucide-react";
import { Tooltip } from "@shared/ui";
import type { Colleague } from "../../../../model/types";
import { Avatar } from "../../../Avatar";

interface IProps {
  colleague: Colleague;
  isView: boolean;
  onRemove: (id: string) => void;
}

export function SignatureSelectedItem({ colleague, isView, onRemove }: IProps) {
  return (
    <Tooltip
      title={
        <div className="flex flex-col gap-0.5 py-0.5 text-left max-w-xs">
          <span className="font-bold text-white text-xs leading-tight">
            {colleague.name}
          </span>
          {colleague.role && (
            <span className="text-emerald-300 font-medium text-[11px] leading-tight">
              {colleague.role}
            </span>
          )}
        </div>
      }
      placement="topLeft"
    >
      <div className="bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            colleague={colleague}
            className="w-7 h-7 text-[10px]"
            allowPreview={false}
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#1e2548] dark:text-slate-100 truncate">
              {colleague.name}
            </p>
            <p className="text-[10px] text-slate-400 truncate">
              {colleague.role || "Сотрудник"}
            </p>
          </div>
        </div>
        {!isView && (
          <Tooltip title="Удалить">
            <button
              type="button"
              onClick={() => onRemove(colleague.id)}
              className="text-slate-400 hover:text-rose-500 transition-colors shrink-0 cursor-pointer"
              aria-label="Удалить"
            >
              <X size={14} />
            </button>
          </Tooltip>
        )}
      </div>
    </Tooltip>
  );
}
