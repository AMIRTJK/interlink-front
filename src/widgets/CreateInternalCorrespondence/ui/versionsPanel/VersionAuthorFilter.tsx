import type { Dispatch, SetStateAction } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronDown, Check } from "lucide-react";
import { cn } from "@shared/lib";
import { If } from "@shared/ui";

export interface IVersionAuthor {
  id: string;
  name: string;
  count: number;
}

interface IProps {
  versionAuthors: IVersionAuthor[];
  selectedAuthorId: string | null;
  setSelectedAuthorId: Dispatch<SetStateAction<string | null>>;
  showAuthorDropdown: boolean;
  setShowAuthorDropdown: Dispatch<SetStateAction<boolean>>;
}

export const VersionAuthorFilter = ({
  versionAuthors,
  selectedAuthorId,
  setSelectedAuthorId,
  showAuthorDropdown,
  setShowAuthorDropdown,
}: IProps) => {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowAuthorDropdown((v) => !v)}
        className={cn(
          "w-30 flex items-center justify-between gap-2 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer text-left",
          selectedAuthorId
            ? "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/35 dark:text-amber-400 dark:border-amber-800/50"
            : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300 dark:bg-th-base dark:border-th-high dark:text-slate-300 dark:hover:border-th-higher",
        )}
      >
        <div className="flex items-center gap-1 min-w-0 flex-1">
          <Search
            size={11}
            className={cn(
              "flex-shrink-0",
              selectedAuthorId ? "text-amber-500" : "text-slate-400",
            )}
          />
          <span className="truncate block flex-1 pr-1">
            {selectedAuthorId
              ? versionAuthors.find((a) => a.id === selectedAuthorId)?.name
              : "Все авторы"}
          </span>
        </div>
        <ChevronDown
          size={11}
          className={cn(
            "transition-transform text-slate-400 flex-shrink-0",
            showAuthorDropdown && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {showAuthorDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            className="absolute right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden w-56 py-1 dark:bg-th-raised dark:border-th-high"
          >
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setSelectedAuthorId(null);
                setShowAuthorDropdown(false);
              }}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-slate-50 font-medium cursor-pointer dark:hover:bg-th-high",
                !selectedAuthorId
                  ? "bg-slate-50 text-th-accent-600 font-bold dark:bg-th-base"
                  : "text-slate-700 dark:text-slate-200",
              )}
            >
              <span>Все авторы</span>
              <If is={!selectedAuthorId}>
                <Check size={12} className="text-th-accent-500" />
              </If>
            </button>

            {versionAuthors.map((auth) => {
              const isSelected = selectedAuthorId === auth.id;
              return (
                <button
                  type="button"
                  key={auth.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setSelectedAuthorId(auth.id);
                    setShowAuthorDropdown(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-slate-50 cursor-pointer dark:hover:bg-th-high",
                    isSelected
                      ? "bg-slate-50 text-th-accent-600 font-bold dark:bg-th-base"
                      : "text-slate-600 dark:text-slate-300",
                  )}
                >
                  <span className="truncate pr-2">{auth.name}</span>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[10px] rounded-md font-mono dark:bg-th-high dark:text-slate-400">
                      {auth.count}
                    </span>
                    <If is={isSelected}>
                      <Check size={12} className="text-th-accent-500" />
                    </If>
                  </div>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
