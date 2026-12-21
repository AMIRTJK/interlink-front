import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@shared/lib";

interface ICompactStructurePaginationProps {
  pageIndex: number;
  totalPages: number;
  from: number;
  to: number;
  total: number;
  onPageChange: (pageIndex: number) => void;
}

const NAV_CLASS =
  "w-6 h-6 rounded-md border flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed";

export const CompactStructurePagination: React.FC<ICompactStructurePaginationProps> = ({
  pageIndex,
  totalPages,
  from,
  to,
  total,
  onPageChange,
}) => {
  const isFirst = pageIndex === 0;
  const isLast = pageIndex === totalPages - 1;

  return (
    <div
      className="flex items-center justify-between gap-3 mt-2 pt-2 border-t border-slate-100 dark:border-th-high"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
        Этапы {from}–{to} из {total}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(pageIndex - 1)}
          disabled={isFirst}
          aria-label="Предыдущие этапы"
          className={cn(
            NAV_CLASS,
            isFirst
              ? "border-slate-100 dark:border-th-high text-slate-300 dark:text-slate-600"
              : "border-slate-200 dark:border-th-higher text-slate-500 dark:text-slate-300 hover:border-th-accent-400 hover:text-th-accent-600 dark:hover:text-th-accent-400",
          )}
        >
          <ChevronLeft size={13} />
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => {
          const targetIndex = pageNumber - 1;
          return (
            <button
              key={`page-${pageNumber}`}
              type="button"
              onClick={() => onPageChange(targetIndex)}
              aria-label={`Страница структуры ${pageNumber}`}
              aria-current={targetIndex === pageIndex}
              className={cn(
                "min-w-[22px] h-6 px-1.5 rounded-md text-[11px] font-bold transition-all cursor-pointer border",
                targetIndex === pageIndex
                  ? "bg-th-accent-600 border-th-accent-600 text-white shadow-xs"
                  : "bg-white dark:bg-th-raised border-slate-200 dark:border-th-higher text-slate-500 dark:text-slate-300 hover:border-th-accent-400 hover:text-th-accent-600 dark:hover:text-th-accent-400",
              )}
            >
              {pageNumber}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(pageIndex + 1)}
          disabled={isLast}
          aria-label="Следующие этапы"
          className={cn(
            NAV_CLASS,
            isLast
              ? "border-slate-100 dark:border-th-high text-slate-300 dark:text-slate-600"
              : "border-slate-200 dark:border-th-higher text-slate-500 dark:text-slate-300 hover:border-th-accent-400 hover:text-th-accent-600 dark:hover:text-th-accent-400",
          )}
        >
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
};
