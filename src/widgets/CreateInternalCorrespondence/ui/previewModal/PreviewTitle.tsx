import { Eye } from "lucide-react";

interface IProps {
  isLandscape: boolean;
  pagesCount: number;
}

export const PreviewTitle = ({ isLandscape, pagesCount }: IProps) => (
  <div className="flex items-center gap-3 min-w-0">
    <div className="w-8 h-8 rounded-lg bg-th-accent-600 flex items-center justify-center flex-shrink-0">
      <Eye size={16} className="text-white" />
    </div>
    <div className="min-w-0">
      <p className="text-sm font-bold text-white truncate">
        Предварительный просмотр
      </p>
      <p className="text-xs text-slate-400 truncate">
        {isLandscape ? "Альбомная ориентация" : "Книжная ориентация"} ·
        A4 · {pagesCount}{" "}
        {pagesCount === 1
          ? "страница"
          : pagesCount < 5
            ? "страницы"
            : "страниц"}
      </p>
    </div>
  </div>
);
