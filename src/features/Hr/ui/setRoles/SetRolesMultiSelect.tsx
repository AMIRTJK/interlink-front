import { useState, useRef, useMemo } from "react";
import { ChevronDown, Check, Search, X } from "lucide-react";
import { If } from "@shared/ui";
import { useClickOutside, IOption } from "./setRolesModel";

interface IProps {
  options: IOption[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
}

export const SetRolesMultiSelect = ({
  options,
  value,
  onChange,
  placeholder,
}: IProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));
  const filtered = useMemo(
    () =>
      options.filter((o) =>
        o.label.toLowerCase().includes(search.toLowerCase()),
      ),
    [options, search],
  );
  const toggle = (v: string) =>
    onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-th-raised bg-white dark:bg-th-deep text-sm flex items-center justify-between cursor-pointer hover:border-th-accent-300 dark:hover:border-th-accent-500 transition-colors"
      >
        <span className={value.length ? "text-slate-900 dark:text-slate-200" : "text-slate-400 dark:text-slate-500"}>
          {value.length ? `Выбрано: ${value.length}` : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <If is={value.length > 0}>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {value.map((v) => (
            <span
              key={v}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-th-accent-50 text-th-accent-700 text-xs font-medium dark:bg-th-accent-900/35 dark:text-th-accent-400"
            >
              {options.find((o) => o.value === v)?.label ?? v}
              <button
                type="button"
                onClick={() => toggle(v)}
                className="hover:text-th-accent-900 dark:hover:text-th-accent-200 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </If>
      <If is={open}>
        <div className="absolute top-full left-0 right-0 mt-1.5 ui-glass-overlay bg-white dark:bg-th-raised border border-slate-200 dark:border-th-high rounded-xl shadow-xl z-50 max-h-60 overflow-hidden">
          <div className="p-2 border-b border-slate-100 dark:border-th-high">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-th-high bg-slate-50 dark:bg-th-deep">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск..."
                className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-200 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>
          <div className="overflow-y-auto max-h-44">
            {filtered.map((o) => (
              <button
                type="button"
                key={o.value}
                onClick={() => toggle(o.value)}
                className={`w-full px-3.5 py-2.5 text-sm text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-th-high/60 cursor-pointer transition-colors ${value.includes(o.value) ? "bg-th-accent-50 text-th-accent-700 dark:bg-th-accent-900/35 dark:text-th-accent-400" : "text-slate-700 dark:text-slate-200"}`}
              >
                <span>{o.label}</span>
                <If is={value.includes(o.value)}>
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
