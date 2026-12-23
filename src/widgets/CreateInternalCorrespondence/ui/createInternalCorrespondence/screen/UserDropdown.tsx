import { AnimatePresence, motion } from "framer-motion";

import { cn } from "@shared/lib";
import type { RecipientOption } from "../../../types";

const MAX_VISIBLE_USERS = 15;

interface IProps {
  isOpen: boolean;
  loadingUsers: boolean;
  availableUsers: RecipientOption[];
  onSelect: (user: RecipientOption) => void;
}

/** Выпадающий список сотрудников под полем получателя. */
export const UserDropdown = ({
  isOpen,
  loadingUsers,
  availableUsers,
  onSelect,
}: IProps) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        className="ui-glass-overlay absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-[999] overflow-y-auto max-h-60 dark:bg-th-raised dark:border-th-high"
      >
        {loadingUsers ? (
          <div className="p-4 text-sm text-center text-slate-400">
            Загрузка...
          </div>
        ) : availableUsers.length > 0 ? (
          availableUsers.slice(0, MAX_VISIBLE_USERS).map((r) => (
            <button
              key={r.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(r);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-th-accent-50 transition-colors text-left"
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                  r.color,
                )}
              >
                {r.initials}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {r.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{r.org}</p>
              </div>
            </button>
          ))
        ) : (
          <div className="p-4 text-sm text-center text-slate-400">
            Ничего не найдено
          </div>
        )}
      </motion.div>
    )}
  </AnimatePresence>
);
