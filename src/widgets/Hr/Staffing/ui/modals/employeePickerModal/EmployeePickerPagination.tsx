import type { Dispatch, SetStateAction } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { If } from '@shared/ui/If';
import { Tooltip } from "@shared/ui";

interface IProps {
  paginationMeta: {
    currentPage: number;
    lastPage: number;
    total: number;
  };
  isSearchLoading: boolean;
  setPage: Dispatch<SetStateAction<number>>;
}

export const EmployeePickerPagination = ({ paginationMeta, isSearchLoading, setPage }: IProps) => (
  <If is={paginationMeta.lastPage > 1}>
    <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
      <Tooltip title="Предыдущая страница">
        <button
          type="button"
          disabled={paginationMeta.currentPage <= 1 || isSearchLoading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="p-1 rounded-lg border border-gray-200 dark:border-th-high disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-th-raised transition-colors cursor-pointer"
          aria-label="Предыдущая страница"
        >
          <ChevronLeft size={14} />
        </button>
      </Tooltip>
      <span className="font-semibold text-gray-700 dark:text-gray-300 px-1">
        {paginationMeta.currentPage} / {paginationMeta.lastPage}
      </span>
      <Tooltip title="Следующая страница">
        <button
          type="button"
          disabled={paginationMeta.currentPage >= paginationMeta.lastPage || isSearchLoading}
          onClick={() => setPage((p) => Math.min(paginationMeta.lastPage, p + 1))}
          className="p-1 rounded-lg border border-gray-200 dark:border-th-high disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-th-raised transition-colors cursor-pointer"
          aria-label="Следующая страница"
        >
          <ChevronRight size={14} />
        </button>
      </Tooltip>
      <span className="text-[11px] text-gray-400 ml-1">
        (всего {paginationMeta.total})
      </span>
    </div>
  </If>
);
