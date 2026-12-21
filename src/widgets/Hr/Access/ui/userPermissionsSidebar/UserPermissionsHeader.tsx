import React from "react";
import { X } from "lucide-react";

interface IProps {
  fullName: string;
  rolesText: string;
  initials: string;
  onClose: () => void;
}

export function UserPermissionsHeader({
  fullName,
  rolesText,
  initials,
  onClose,
}: IProps) {
  return (
    <div className="p-5 border-b border-slate-50 flex items-start justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold bg-th-accent-50 text-th-accent-600 dark:bg-th-accent-900/35 dark:text-th-accent-400">
          {initials || "П"}
        </div>
        <div>
          <h4 className="font-bold text-slate-800 text-sm leading-tight dark:text-slate-100">
            {fullName}
          </h4>
          <p className="text-[10px] text-slate-400 font-medium leading-none mt-0.5">
            {rolesText}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Закрыть"
        className="p-1 rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors dark:hover:bg-th-high"
      >
        <X size={16} />
      </button>
    </div>
  );
}
