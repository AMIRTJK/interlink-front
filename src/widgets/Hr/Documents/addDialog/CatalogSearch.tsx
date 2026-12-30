import { useRef } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@shared/lib";
import { FIELD_CLASS } from "../../Settings/common";

interface IProps {
  value: string;
  onChange: (value: string) => void;
}

const SEARCH_MAX = 100;

export const CatalogSearch = ({ value, onChange }: IProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <div className="relative">
      <Search
        size={15}
        aria-hidden
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
      />
      <input
        ref={inputRef}
        value={value}
        maxLength={SEARCH_MAX}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Найти документ…"
        aria-label="Поиск по названию и описанию"
        className={cn(FIELD_CLASS, "h-10 rounded-full pl-9 pr-10")}
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Очистить поиск"
          className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-slate-500 outline-th-accent-500 transition-colors hover:bg-slate-500/10 hover:text-slate-800 focus-visible:outline-2 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
};
