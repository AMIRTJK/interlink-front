import { cn } from "@shared/lib";
import type { SearchHit } from "./model";

interface IProps {
  query: string;
  hits: SearchHit[];
  activeHit: number;
  onGo: (index: number) => void;
}

export const NavigationResultsTab = ({ query, hits, activeHit, onGo }: IProps) => (
  <>
    {query.trim() === "" ? (
      <div className="px-3 py-8 text-center text-[11px] text-slate-400 leading-relaxed">
        Введите текст в поле поиска, чтобы найти его в документе.
      </div>
    ) : hits.length === 0 ? (
      <div className="px-3 py-8 text-center text-[11px] text-slate-400">
        Ничего не найдено.
      </div>
    ) : (
      hits.map((hit, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onGo(i)}
          className={cn(
            "w-full text-left px-2.5 py-2 rounded-lg text-[11px] leading-snug transition-colors cursor-pointer",
            activeHit === i
              ? "bg-th-accent-50 text-slate-700 dark:bg-th-accent-900/35 dark:text-slate-200"
              : "text-slate-500 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:bg-th-high/80",
          )}
        >
          <span className="text-slate-400">{hit.before}</span>
          <span className="bg-amber-200 text-slate-900 font-semibold rounded-sm px-0.5 dark:text-slate-100">
            {hit.match}
          </span>
          <span className="text-slate-400">{hit.after}</span>
          <span className="block mt-0.5 text-[10px] text-slate-400">
            Страница {hit.page + 1}
          </span>
        </button>
      ))
    )}
  </>
);
