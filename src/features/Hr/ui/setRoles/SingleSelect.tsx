import { useState, useRef, useMemo } from "react";
import { ChevronDown, Check, Search, Loader2 } from "lucide-react";
import { If, Avatar } from "@shared/ui";
import { useClickOutside, IOption } from "./setRolesModel";

interface IProps {
  options: IOption[];
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  showAvatar?: boolean;
  onSearch?: (q: string) => void;
  isLoading?: boolean;
  selectedOption?: IOption | null;
}

export const SingleSelect = ({
  options,
  value,
  onChange,
  placeholder,
  showAvatar = false,
  onSearch,
  isLoading = false,
  selectedOption,
}: IProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));
  const filtered = useMemo(
    () =>
      onSearch
        ? options
        : options.filter((o) =>
            o.label.toLowerCase().includes(search.toLowerCase()),
          ),
    [options, search, onSearch],
  );
  const selected = options.find((o) => o.value === value) ?? selectedOption ?? undefined;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-th-raised bg-white dark:bg-th-deep text-sm flex items-center justify-between cursor-pointer hover:border-th-accent-300 dark:hover:border-th-accent-500 transition-colors"
      >
        <span
          className={`flex items-center gap-2.5 min-w-0 ${selected ? "text-slate-900 dark:text-slate-200" : "text-slate-400 dark:text-slate-500"}`}
        >
          <If is={showAvatar && Boolean(selected)}>
            <Avatar
              colleague={{
                id: selected?.value,
                name: selected?.label,
                photo: selected?.photo,
                initials: selected?.initials,
              }}
              className="w-6 h-6 text-[10px]"
              allowPreview={true}
            />
          </If>
          <span className="truncate">
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <If is={open}>
        <div className="absolute top-full left-0 right-0 mt-1.5 ui-glass-overlay bg-white dark:bg-th-raised border border-slate-200 dark:border-th-high rounded-xl shadow-xl z-50 max-h-60 overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-th-high">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-th-high bg-slate-50 dark:bg-th-deep">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  onSearch?.(e.target.value);
                }}
                placeholder="Поиск..."
                className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-200 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
              <If is={isLoading}>
                <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin shrink-0" />
              </If>
            </div>
          </div>
          <div className="overflow-y-auto max-h-44">
            <If is={!isLoading && filtered.length === 0}>
              <div className="px-3.5 py-4 text-xs text-center text-slate-400 dark:text-slate-500">
                Ничего не найдено
              </div>
            </If>
            {filtered.map((o) => (
              <button
                type="button"
                key={o.value}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                  setSearch("");
                  onSearch?.("");
                }}
                className={`w-full px-3.5 py-2.5 text-sm text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-th-high/60 cursor-pointer transition-colors ${o.value === value ? "bg-th-accent-50 text-th-accent-700 dark:bg-th-accent-900/35 dark:text-th-accent-400" : "text-slate-700 dark:text-slate-200"}`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <If is={showAvatar}>
                    <Avatar
                      colleague={{
                        id: o.value,
                        name: o.label,
                        photo: o.photo,
                        initials: o.initials,
                      }}
                      className="w-7 h-7 text-[10px]"
                      allowPreview={true}
                    />
                  </If>
                  <span className="truncate">{o.label}</span>
                </span>
                <If is={o.value === value}>
                  <Check className="w-4 h-4 text-th-accent-600 dark:text-th-accent-400" />
                </If>
              </button>
            ))}
          </div>
        </div>
      </If>
    </div>
  );
};
