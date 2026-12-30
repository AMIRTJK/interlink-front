import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZE_OPTIONS } from "./model";
import { PageSizeSelect } from "./PageSizeSelect";

interface IProps {
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
  pageSizeOptions?: readonly number[];
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
}

/** Сколько страниц ещё помещается в ряд целиком. */
const FULL_ROW_PAGES = 7;

/** Первая, последняя и соседние с текущей; отрицательное число — пропуск между ними. */
const getPageItems = (page: number, totalPages: number): number[] => {
  const all = Array.from({ length: totalPages }, (_, index) => index + 1);
  if (totalPages <= FULL_ROW_PAGES) return all;
  return all
    .filter((item) => item === 1 || item === totalPages || Math.abs(item - page) <= 1)
    .flatMap((item, index, shown) => {
      const previous = shown[index - 1] ?? 0;
      return item - previous > 1 ? [-item, item] : [item];
    });
};

export const EmployeesPagination = ({
  total,
  page,
  totalPages,
  pageSize,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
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
          options={pageSizeOptions}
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
        {getPageItems(page, totalPages).map((pageNum) => {
          if (pageNum < 0) {
            return (
              <span key={pageNum} aria-hidden className="w-6 text-center text-sm text-gray-500">
                …
              </span>
            );
          }
          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPage(pageNum)}
              aria-label={`Страница ${pageNum}`}
              aria-current={page === pageNum ? "page" : undefined}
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
