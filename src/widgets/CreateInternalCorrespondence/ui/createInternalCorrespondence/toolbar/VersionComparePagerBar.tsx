import { Clock } from "lucide-react";

// Шапка режима истории версий. Постраничной навигации здесь нет намеренно:
// правая колонка выводится всеми листами сразу, напротив соответствующих
// страниц слева, и листается общей прокруткой страницы.
interface IProps {
  latestVersionNumber?: number | string;
  activeVersionNumber?: number | string;
  activeVersionDate?: string;
  versionCompareTotal: number;
}

export const VersionComparePagerBar = ({
  latestVersionNumber,
  activeVersionNumber,
  activeVersionDate,
  versionCompareTotal,
}: IProps) => (
  <div className="ui-glass-soft flex items-center justify-between gap-4 px-4 py-2 bg-white border-b border-slate-200 shadow-sm font-sans dark:bg-th-raised dark:border-th-high">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 shrink-0 dark:text-slate-200">
      <Clock size={14} className="text-amber-500" />
      <span>
        История версий — Слева: Актуальная версия №{latestVersionNumber}
        {" • "}
        Справа: Версия №{activeVersionNumber}
        {activeVersionDate ? ` (${new Date(activeVersionDate).toLocaleDateString("ru-RU")})` : ""}
      </span>
    </div>

    <span className="text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap shrink-0 dark:text-slate-300">
      Страниц: {versionCompareTotal}
    </span>
  </div>
);
