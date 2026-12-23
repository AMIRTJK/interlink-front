import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { getInitials, useDebouncedCallback, useGetQuery } from "@shared/lib";
import { ApiRoutes } from "@shared/api";
import { Avatar } from "@shared/ui";
import { INITIALS_OPTIONS } from "../model";
import { ExecutorUser } from "./taskFormFieldsModel";

const extractUserPhoto = (u: ExecutorUser): string | null =>
  u.photo_url || u.photo_path || u.avatar || u.photo || null;

interface IProps {
  selectedExecutor: ExecutorUser | null;
  setSelectedExecutor: (u: ExecutorUser | null) => void;
  borderless?: boolean;
}

export const ExecutorSearchInput: React.FC<IProps> = ({
  selectedExecutor,
  setSelectedExecutor,
  borderless = false,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showExecutorDropdown, setShowExecutorDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const applySearch = useDebouncedCallback((val: unknown) => {
    setDebouncedQuery(String(val ?? "").trim());
  }, 300);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-avatar-preview-portal="true"]')) return;
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowExecutorDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchParams = useMemo(
    () => (debouncedQuery ? { query: debouncedQuery } : { query: "" }),
    [debouncedQuery],
  );

  const { data: usersData, isFetching: loadingUsers } = useGetQuery({
    url: ApiRoutes.GET_INTERNAL_RECIPIENTS_USERS,
    useToken: true,
    params: searchParams,
    options: { keepPreviousData: true },
  });

  const apiUsersList: ExecutorUser[] =
    usersData?.data?.data && Array.isArray(usersData.data.data)
      ? usersData.data.data
      : Array.isArray(usersData?.data)
        ? usersData.data
        : Array.isArray(usersData)
          ? usersData
          : [];

  return (
    <div ref={containerRef} className="relative">
      <div
        className={
          borderless
            ? "flex items-center gap-2.5 py-0.5 transition-all"
            : "flex items-center gap-2.5 border border-slate-200 dark:border-th-high bg-white dark:bg-th-deep rounded-xl px-3 py-2 focus-within:border-th-accent-500 focus-within:ring-2 focus-within:ring-th-accent-500/20 transition-all"
        }
      >
        {!selectedExecutor && (
          <Search size={14} className="text-slate-400 flex-shrink-0" />
        )}
        {selectedExecutor ? (
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <Avatar
              colleague={{
                id: selectedExecutor.id,
                name: selectedExecutor.full_name,
                photo: extractUserPhoto(selectedExecutor),
                initials: getInitials(selectedExecutor.full_name, INITIALS_OPTIONS),
              }}
              className="w-8 h-8 text-xs"
              allowPreview={true}
            />
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex-1 truncate">
              {selectedExecutor.full_name}
            </span>
            <button
              aria-label="Сбросить исполнителя"
              type="button"
              onClick={() => {
                setSelectedExecutor(null);
                setInputValue("");
                setDebouncedQuery("");
              }}
              className="p-1 text-slate-400 hover:text-rose-500 transition-colors flex-shrink-0 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <input
            type="text"
            value={inputValue}
            onChange={(e) => {
              const v = e.target.value;
              setInputValue(v);
              applySearch(v);
              setShowExecutorDropdown(true);
            }}
            onFocus={() => setShowExecutorDropdown(true)}
            placeholder="Найти исполнителя..."
            className="flex-1 text-sm outline-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-transparent min-w-0"
          />
        )}
        {loadingUsers && !selectedExecutor && (
          <Loader2 size={14} className="animate-spin text-th-accent-500 flex-shrink-0" />
        )}
      </div>
      {showExecutorDropdown && !selectedExecutor && (
        <div className="ui-glass-overlay absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-th-raised border border-slate-200 dark:border-th-high rounded-xl shadow-xl z-50 py-1 overflow-y-auto max-h-48">
          {loadingUsers && apiUsersList.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-3 text-slate-400">
              <Loader2 size={14} className="animate-spin" />
              <span className="text-xs">Загрузка...</span>
            </div>
          ) : apiUsersList.length > 0 ? (
            apiUsersList.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setSelectedExecutor(u);
                  setShowExecutorDropdown(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 dark:hover:bg-th-high/60 transition-colors text-left cursor-pointer"
              >
                <Avatar
                  colleague={{
                    id: u.id,
                    name: u.full_name,
                    photo: extractUserPhoto(u),
                    initials: getInitials(u.full_name, INITIALS_OPTIONS),
                  }}
                  className="w-8 h-8 text-xs"
                  allowPreview={true}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {u.full_name}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-mono">
                    {u.phone}
                  </p>
                </div>
              </button>
            ))
          ) : (
            <p className="text-xs text-slate-400 text-center py-3">Ничего не найдено</p>
          )}
        </div>
      )}
    </div>
  );
};
