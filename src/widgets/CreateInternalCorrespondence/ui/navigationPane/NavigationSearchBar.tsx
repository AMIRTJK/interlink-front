import { Search, X, ChevronUp, ChevronDown } from "lucide-react";
import { Tooltip } from "@shared/ui";

interface IProps {
  query: string;
  hitsCount: number;
  activeHit: number;
  onQueryChange: (value: string) => void;
  onClear: () => void;
  onStep: (delta: number) => void;
}

export const NavigationSearchBar = ({
  query,
  hitsCount,
  activeHit,
  onQueryChange,
  onClear,
  onStep,
}: IProps) => (
  <div className="px-3 py-2.5 border-b border-slate-100 flex-shrink-0 dark:border-th-high">
    <div className="relative flex items-center">
      <Search
        size={14}
        className="absolute left-2.5 text-slate-400 pointer-events-none"
      />
      <input
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          e.preventDefault();
          onStep(e.shiftKey ? -1 : 1);
        }}
        placeholder="Поиск в документе"
        className="w-full pl-8 pr-16 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-th-accent-400 focus:outline-none transition-colors dark:border-th-high dark:bg-th-base/60 dark:focus:bg-th-raised"
      />
      <div className="absolute right-1 flex items-center gap-0.5">
        {query.trim() !== "" && (
          <Tooltip title="Очистить">
            <button
              type="button"
              onClick={onClear}
              aria-label="Очистить"
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer dark:hover:text-slate-200 dark:hover:bg-th-high"
            >
              <X size={12} />
            </button>
          </Tooltip>
        )}
        <Tooltip title="Предыдущее совпадение">
          <span className="inline-flex flex-shrink-0">
            <button
              type="button"
              onClick={() => onStep(-1)}
              disabled={!hitsCount}
              aria-label="Предыдущее совпадение"
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer dark:hover:text-slate-200 dark:hover:bg-th-high"
            >
              <ChevronUp size={12} />
            </button>
          </span>
        </Tooltip>
        <Tooltip title="Следующее совпадение">
          <span className="inline-flex flex-shrink-0">
            <button
              type="button"
              onClick={() => onStep(1)}
              disabled={!hitsCount}
              aria-label="Следующее совпадение"
              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer dark:hover:text-slate-200 dark:hover:bg-th-high"
            >
              <ChevronDown size={12} />
            </button>
          </span>
        </Tooltip>
      </div>
    </div>
    {query.trim() !== "" && (
      <div className="mt-1.5 px-0.5 text-[11px] text-slate-500 dark:text-slate-400">
        {hitsCount
          ? `Совпадение ${activeHit + 1} из ${hitsCount}`
          : "Совпадений нет"}
      </div>
    )}
  </div>
);
