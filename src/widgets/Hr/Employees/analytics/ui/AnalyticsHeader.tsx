import { useState } from "react";
import { FileDown, FileSpreadsheet, Loader2 } from "lucide-react";
import { Tooltip } from "@shared/ui";
import { SECTIONS, TOOLTIP_Z_INDEX, type TChartView, type TSection } from "../model";
import { PillTabs } from "./PillTabs";
import { ViewSwitch } from "./ViewSwitch";

interface IProps {
  section: TSection;
  onSection: (section: TSection) => void;
  commonView: TChartView | null;
  onAllViews: (view: TChartView) => void;
  onExport: () => Promise<void> | void;
}

const BUTTON_CLASS =
  "ui-glass-soft inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-slate-700 shadow-sm outline-th-accent-500 transition-colors hover:border-th-accent-400 hover:text-th-accent-700 focus-visible:outline-2 disabled:cursor-default disabled:opacity-60 dark:border-th-high dark:bg-th-raised dark:text-slate-200 dark:hover:border-th-accent-500 dark:hover:text-th-accent-300";

export const AnalyticsHeader = ({
  section,
  onSection,
  commonView,
  onAllViews,
  onExport,
}: IProps) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    void Promise.resolve(onExport()).finally(() => setIsExporting(false));
  };

  return (
    <header className="hr-analytics__header shrink-0 border-b border-zinc-200 px-4 pb-3 pt-4 sm:px-6 sm:pt-5 dark:border-th-high">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 lg:pr-12">
        <div className="min-w-0 pr-10 lg:pr-0">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-th-accent-700 dark:text-th-accent-300">
            HR · Аналитика
          </p>
          <h2 className="mt-1 text-xl font-semibold leading-7 text-slate-800 dark:text-slate-100">
            Аналитика персонала
          </h2>
          <p className="mt-0.5 hidden text-[13px] text-slate-500 sm:block dark:text-slate-400">
            Живая сводка по реестру сотрудников — выберите вид каждого графика.
          </p>
        </div>

        <div className="hr-analytics__no-print flex flex-wrap items-center gap-2">
          <Tooltip
            title="Откроется печать — выберите «Сохранить как PDF»"
            zIndex={TOOLTIP_Z_INDEX}
          >
            <button
              type="button"
              aria-label="Экспорт PDF"
              onClick={() => window.print()}
              className={BUTTON_CLASS}
            >
              <FileDown size={14} aria-hidden />
              <span className="hidden sm:inline">Экспорт PDF</span>
            </button>
          </Tooltip>
          <Tooltip title="Скачать список сотрудников в Excel" zIndex={TOOLTIP_Z_INDEX}>
            <button
              type="button"
              aria-label="Excel"
              aria-busy={isExporting}
              disabled={isExporting}
              onClick={handleExport}
              className={BUTTON_CLASS}
            >
              {isExporting ? (
                <Loader2 size={14} className="animate-spin" aria-hidden />
              ) : (
                <FileSpreadsheet size={14} aria-hidden />
              )}
              <span className="hidden sm:inline">Excel</span>
            </button>
          </Tooltip>
          <span className="ml-1 hidden text-xs text-slate-500 min-[400px]:inline dark:text-slate-400">
            Все графики
          </span>
          <ViewSwitch label="Вид всех графиков" value={commonView} onChange={onAllViews} />
        </div>
      </div>

      <div className="mt-3">
        <PillTabs label="Разделы аналитики" items={SECTIONS} value={section} onChange={onSection} />
      </div>
    </header>
  );
};
