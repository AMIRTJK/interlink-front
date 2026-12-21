import { ChevronLeft, ChevronRight } from "lucide-react";

interface IProps {
  currentPage: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}

export const PreviewPagination = ({ currentPage, total, onPrev, onNext }: IProps) => (
<div
  className="flex-shrink-0 flex items-center gap-4 bg-th-raised border border-th-higher px-4 py-2 rounded-2xl shadow-xl z-10 my-2"
  onClick={(e) => e.stopPropagation()}
>
  <button
    aria-label="Предыдущая страница"
    disabled={currentPage === 0}
    onClick={onPrev}
    className="p-1.5 rounded-xl text-slate-200 hover:bg-th-high disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
  >
    <ChevronLeft size={18} />
  </button>

  <span className="text-sm font-semibold text-slate-200 min-w-[100px] text-center tabular-nums">
    Страница {currentPage + 1} из {total}
  </span>

  <button
    aria-label="Следующая страница"
    disabled={currentPage === total - 1}
    onClick={onNext}
    className="p-1.5 rounded-xl text-slate-200 hover:bg-th-high disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
  >
    <ChevronRight size={18} />
  </button>
</div>
);
