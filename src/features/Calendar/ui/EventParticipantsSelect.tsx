import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Check } from "lucide-react";
import { cn } from "@shared/lib";
import { Tooltip, Avatar, type IUserAvatarItem } from "@shared/ui";

export interface IParticipantUser extends IUserAvatarItem {
  id: string | number;
  name: string;
  role?: string;
}

interface IProps {
  value?: (string | number)[];
  onChange?: (value: (string | number)[]) => void;
  users: IParticipantUser[];
  isLoading?: boolean;
}

const MAX_VISIBLE_PILLS = 2;

export const EventParticipantsSelect = ({
  value = [],
  onChange,
  users = [],
  isLoading = false,
}: IProps) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedIds = (value || []).map((v) => String(v));

  const toggleUser = (id: string | number) => {
    const idStr = String(id);
    const newSelected = selectedIds.includes(idStr)
      ? value.filter((v) => String(v) !== idStr)
      : [...value, typeof id === "number" ? id : Number(id) || id];
    onChange?.(newSelected);
  };

  const removeUser = (id: string | number) => {
    const idStr = String(id);
    onChange?.(value.filter((v) => String(v) !== idStr));
  };

  const filteredUsers = users.filter((u) => {
    const nameMatch = (u.name || "").toLowerCase().includes(query.toLowerCase());
    const roleMatch = (u.role || "").toLowerCase().includes(query.toLowerCase());
    return nameMatch || roleMatch;
  });

  const selectedUsers = users.filter((u) => selectedIds.includes(String(u.id)));
  const visibleSelectedUsers = selectedUsers.slice(0, MAX_VISIBLE_PILLS);
  const hiddenSelectedUsers = selectedUsers.slice(MAX_VISIBLE_PILLS);

  const isSearching = query.length > 0;

  return (
    <div ref={containerRef} className="relative">
      {/* Input with selected participant pills inside (hidden while typing search) */}
      <div
        onClick={() => {
          inputRef.current?.focus();
          setIsOpen(true);
        }}
        className="relative flex items-center gap-1.5 flex-nowrap overflow-hidden w-full h-10 bg-zinc-100 dark:bg-th-raised hover:bg-zinc-200/70 dark:hover:bg-th-high/60 focus-within:bg-zinc-50 dark:focus-within:bg-th-raised border border-zinc-200 dark:border-white/10 focus-within:border-th-accent-500 rounded-2xl pl-2.5 pr-9 transition-all duration-200 cursor-text"
      >
        {!isSearching && visibleSelectedUsers.length > 0 && (
          <div className="flex items-center gap-1.5 min-w-0 shrink">
            {visibleSelectedUsers.map((u) => (
              <Tooltip key={u.id} title={`${u.name} — ${u.role || "Сотрудник"}`}>
                <span className="inline-flex items-center gap-1.5 pl-1 pr-1.5 py-0.5 bg-white dark:bg-th-high/80 border border-slate-200/90 dark:border-white/10 rounded-full shadow-2xs text-[11px] font-semibold text-slate-800 dark:text-slate-100 min-w-0">
                  <Avatar colleague={u} className="w-4.5 h-4.5 text-[8px] shrink-0" />
                  <span className="truncate max-w-[125px]">{u.name}</span>
                  <button
                    type="button"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeUser(u.id);
                    }}
                    aria-label={`Удалить ${u.name}`}
                    className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer p-0.5 rounded-full shrink-0"
                  >
                    <X size={11} />
                  </button>
                </span>
              </Tooltip>
            ))}

            {hiddenSelectedUsers.length > 0 && (
              <Tooltip
                placement="bottom"
                title={
                  <div
                    className={cn(
                      "flex flex-col gap-1.5 p-0.5 max-w-xs",
                      hiddenSelectedUsers.length >= 3 && "max-h-[116px] overflow-y-auto pr-1.5",
                    )}
                    style={{ scrollbarWidth: "auto" }}
                  >
                    {hiddenSelectedUsers.map((u) => (
                      <div key={u.id} className="min-w-0 text-xs">
                        <p className="font-semibold text-white truncate">{u.name}</p>
                        {u.role && (
                          <p className="text-[10px] text-slate-300 truncate">{u.role}</p>
                        )}
                      </div>
                    ))}
                  </div>
                }
              >
                <span className="inline-flex items-center px-2 py-0.5 bg-th-accent-500/15 dark:bg-th-accent-500/20 border border-th-accent-500/30 rounded-full text-[11px] font-bold text-th-accent-700 dark:text-th-accent-300 shrink-0">
                  +{hiddenSelectedUsers.length}
                </span>
              </Tooltip>
            )}
          </div>
        )}

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !query && selectedUsers.length > 0) {
              removeUser(selectedUsers[selectedUsers.length - 1].id);
            }
          }}
          className={cn(
            "bg-transparent outline-none text-xs font-semibold text-zinc-800 dark:text-slate-100 placeholder:text-zinc-400 dark:placeholder:text-slate-500",
            isSearching || selectedUsers.length === 0
              ? "flex-1 min-w-0 pl-1.5"
              : "w-1 min-w-0",
          )}
          placeholder={
            selectedUsers.length > 0
              ? ""
              : isLoading
                ? "Загрузка пользователей..."
                : "Поиск коллеги..."
          }
        />

        {query ? (
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setQuery("");
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer p-0.5"
            title="Очистить"
          >
            <X size={14} />
          </button>
        ) : (
          <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
        )}
      </div>

      {/* Dropdown menu */}
      <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.12 }}
              className="absolute z-50 left-0 right-0 top-full mt-1.5 bg-white dark:bg-th-raised border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden py-1"
            >
              <div
                className="max-h-[124px] overflow-y-auto divide-y divide-slate-100/60 dark:divide-white/5"
                style={{ scrollbarWidth: "auto" }}
              >
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => {
                  const isSelected = selectedIds.includes(String(user.id));
                  return (
                    <div
                      key={user.id}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors text-left cursor-pointer select-none",
                        isSelected
                          ? "bg-th-accent-50/80 dark:bg-th-accent-950/40 hover:bg-th-accent-100/70 dark:hover:bg-th-accent-900/50"
                          : "hover:bg-slate-50 dark:hover:bg-th-high/60",
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          onMouseDown={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <Avatar colleague={user} className="w-7 h-7 text-[10px]" />
                        </div>
                        <Tooltip
                          title={
                            <div className="p-0.5 max-w-xs">
                              <p className="font-bold text-xs text-white">{user.name}</p>
                              {user.role && (
                                <p className="text-[10px] text-slate-300 mt-0.5 font-normal">
                                  {user.role}
                                </p>
                              )}
                            </div>
                          }
                          placement="right"
                        >
                          <div
                            className="min-w-0 flex-1 cursor-pointer"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              toggleUser(user.id);
                            }}
                          >
                            <p
                              className={cn(
                                "text-xs font-bold truncate",
                                isSelected
                                  ? "text-th-accent-700 dark:text-th-accent-300"
                                  : "text-slate-800 dark:text-slate-100",
                              )}
                            >
                              {user.name}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">
                              {user.role || "Сотрудник"}
                            </p>
                          </div>
                        </Tooltip>
                      </div>

                      {/* Checkbox indicator */}
                      <div
                        onMouseDown={(e) => {
                          e.preventDefault();
                          toggleUser(user.id);
                        }}
                        className={cn(
                          "w-4.5 h-4.5 rounded-md flex items-center justify-center transition-all shrink-0 border cursor-pointer",
                          isSelected
                            ? "bg-th-accent-600 border-th-accent-600 text-white shadow-2xs"
                            : "border-slate-300 dark:border-white/20 bg-white/80 dark:bg-th-raised hover:border-th-accent-600/50",
                        )}
                      >
                        {isSelected && <Check size={11} strokeWidth={3} />}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-5 px-4 text-center">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Не найдено
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                    По вашему запросу сотрудники не найдены
                  </p>
                </div>
              )}
              </div>
            </motion.div>
          )}
      </AnimatePresence>
    </div>
  );
};
