import { Tooltip } from "@shared/ui";
import { cn } from "@shared/lib";
import { CHART_VIEWS, TOOLTIP_Z_INDEX, type TChartView } from "../model";

interface IProps {
  label: string;
  /** `null` — у карточек разные виды, ни один не выбран. */
  value: TChartView | null;
  onChange: (view: TChartView) => void;
}

/** Переключатель вида графика; плашка переезжает к выбранной иконке. */
export const ViewSwitch = ({ label, value, onChange }: IProps) => {
  const activeIndex = CHART_VIEWS.findIndex((view) => view.value === value);
  return (
    <div
      role="group"
      aria-label={label}
      className="hr-analytics__no-print relative flex shrink-0 rounded-full border border-zinc-200 bg-slate-500/5 p-0.5 dark:border-th-high dark:bg-th-base/40"
    >
      {activeIndex >= 0 && (
        <span
          aria-hidden
          className="absolute left-0.5 top-0.5 size-7 rounded-full bg-th-accent-600 shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
      )}
      {CHART_VIEWS.map(({ value: view, label: viewLabel, Icon }) => (
        <Tooltip key={view} title={viewLabel} zIndex={TOOLTIP_Z_INDEX}>
          <button
            type="button"
            aria-label={viewLabel}
            aria-pressed={view === value}
            onClick={() => onChange(view)}
            className={cn(
              "relative grid size-7 cursor-pointer place-items-center rounded-full outline-th-accent-500 transition-colors focus-visible:outline-2",
              view === value
                ? "text-white"
                : "text-slate-500 hover:text-th-accent-600 dark:text-slate-400 dark:hover:text-th-accent-400",
            )}
          >
            <Icon size={14} aria-hidden />
          </button>
        </Tooltip>
      ))}
    </div>
  );
};
