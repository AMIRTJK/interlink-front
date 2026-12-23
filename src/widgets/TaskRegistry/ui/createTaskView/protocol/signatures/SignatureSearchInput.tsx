import { motion, AnimatePresence } from "framer-motion";
import { Tooltip } from "@shared/ui";
import type { Colleague } from "../../../../model/types";
import { Avatar } from "../../../Avatar";

interface IProps {
  autoFocus: boolean;
  query: string;
  onQueryChange: (val: string) => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  options: Colleague[];
  placeholder: string;
  onAdd: (id: string) => void;
}

export function SignatureSearchInput({
  autoFocus,
  query,
  onQueryChange,
  isOpen,
  onOpenChange,
  options,
  placeholder,
  onAdd,
}: IProps) {
  return (
    <div className="relative">
      <input
        type="text"
        autoFocus={autoFocus}
        value={query}
        onChange={(e) => {
          onQueryChange(e.target.value);
          onOpenChange(true);
        }}
        onFocus={() => onOpenChange(true)}
        onClick={() => onOpenChange(true)}
        className="w-full h-12 px-4 bg-gradient-to-br from-white/95 to-[#d9e0f2]/40 dark:bg-none dark:bg-th-raised/60 dark:border-th-high/60 border border-white/90 rounded-2xl outline-none text-xs font-semibold text-[#1e2548] placeholder:text-[#9aa2c8] shadow-[0_4px_16px_rgb(var(--th-accent-rgb)/0.06)]"
        placeholder={placeholder}
      />
      <AnimatePresence>
        {isOpen && options.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute z-50 left-0 right-0 top-full mt-1.5 ui-glass-overlay bg-white dark:bg-th-raised border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-100/60 dark:divide-white/5"
          >
            {options.map((col) => (
              <Tooltip
                key={col.id}
                title={
                  <div className="flex flex-col gap-0.5 py-0.5 text-left max-w-xs">
                    <span className="font-bold text-white text-xs leading-tight">
                      {col.name}
                    </span>
                    {col.role && (
                      <span className="text-emerald-300 font-medium text-[11px] leading-tight">
                        {col.role}
                      </span>
                    )}
                  </div>
                }
                placement="topLeft"
                mouseEnterDelay={0.1}
              >
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onAdd(col.id);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-th-high/60 transition-colors text-left cursor-pointer"
                >
                  <Avatar
                    colleague={col}
                    className="w-7 h-7 text-[10px]"
                    allowPreview={false}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      {col.name}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {col.role || "Сотрудник"}
                    </p>
                  </div>
                </button>
              </Tooltip>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
