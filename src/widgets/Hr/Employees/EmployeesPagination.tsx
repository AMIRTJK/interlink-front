import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZE_OPTIONS } from "./model";
import { PageSizeSelect } from "./PageSizeSelect";

interface IProps {
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
}

export const EmployeesPagination = ({
  total,
  page,
  totalPages,
  pageSize,
  onPage,
  onPageSize,
}: IProps) => (
  <div className="flex flex-wrap items-center justify-between gap-3 mt-8">
    <div className="flex items-center gap-3 text-sm text-gray-500">
      <span>
        Показано {(page - 1) * pageSize + 1}–
        {Math.min(page * pageSize, total)} из{" "}
        {total}
      </span>
      <div className="flex items-center gap-1.5">
        <span className="hidden sm:inline">Строк на странице:</span>
        <PageSizeSelect
          value={pageSize}
          options={PAGE_SIZE_OPTIONS}
          onChange={onPageSize}
        />
      </div>
    </div>
    {totalPages > 1 && (
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page === 1}
          aria-label="Предыдущая страница"
          className="p-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all dark:border-th-high dark:bg-th-raised dark:text-slate-400 dark:hover:bg-th-high"
        >
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: totalPages }, (_, i) => {
          const pageNum = i + 1;
          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPage(pageNum)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                page === pageNum
                  ? "bg-th-accent-600 text-white shadow-md shadow-th-accent-900/30"
                  : "border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 dark:border-th-high dark:bg-th-raised dark:text-slate-400 dark:hover:bg-th-high"
              }`}
            >
              {pageNum}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page === totalPages}
          aria-label="Следующая страница"
          className="p-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all dark:border-th-high dark:bg-th-raised dark:text-slate-400 dark:hover:bg-th-high"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    )}
  </div>
);
