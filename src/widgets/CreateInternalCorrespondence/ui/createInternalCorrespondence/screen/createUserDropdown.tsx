import { AnimatePresence, motion } from "framer-motion";

import { cn } from "../../../lib/utils";
import type { RecipientOption } from "../../../types";

/**
 * Выпадающий список сотрудников под полем получателя. Исходный экран объявлял
 * этот компонент прямо в рендере, поэтому на каждый рендер владельца он
 * получался новым типом и перемонтировался. Фабрика сохраняет это поведение
 * при переносе; см. находки рефакторинга.
 */
export const createUserDropdown = (
  loadingUsers: boolean,
  availableUsers: RecipientOption[],
) => {
  const UserDropdown = ({
    isOpen,
    onSelect,
    onClose,
    search,
  }: {
    isOpen: boolean;
    onSelect: (user: RecipientOption) => void;
    onClose: () => void;
    search: string;
  }) => (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-[999] overflow-y-auto max-h-60 dark:bg-th-raised dark:border-th-high"
        >
          {loadingUsers ? (
            <div className="p-4 text-sm text-center text-slate-400">
              Загрузка...
            </div>
          ) : availableUsers.length > 0 ? (
            availableUsers.slice(0, 15).map((r) => (
              <button
                key={r.id}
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

  return UserDropdown;
};
