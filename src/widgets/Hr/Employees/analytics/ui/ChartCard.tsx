import { useId, useState, type ReactNode } from "react";
import { NoBackendNote } from "../../../common";
import { CHARTS, describeValue } from "../charts";
import { sumValues } from "../lib/chart";
import { DEMO_LABEL, type ICardData, type IChartPoint, type TChartView } from "../model";
import { ViewSwitch } from "./ViewSwitch";

interface IProps {
  data: ICardData;
  view: TChartView;
  onView: (view: TChartView) => void;
  /** Под-вкладки карточки между заголовком и графиком. */
  toolbar?: ReactNode;
}

export const ChartCard = ({ data, view, onView, toolbar }: IProps) => {
  const { title, subtitle, points, unit, hasShare, center, footer, emptyText, isDemo } = data;
  const titleId = useId();
  const [active, setActive] = useState<IChartPoint | null>(null);
  const Chart = CHARTS[view];

  return (
    <section
      aria-labelledby={titleId}
      className="hr-analytics__card ui-glass-soft min-w-0 rounded-2xl border border-zinc-200 bg-white p-4 transition-shadow hover:shadow-lg sm:p-[18px] dark:border-th-high dark:bg-th-raised"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1 basis-48">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 id={titleId} className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {title}
            </h3>
            {isDemo && <NoBackendNote isCompact>{DEMO_LABEL}</NoBackendNote>}
          </div>
          <p className="hr-chart__muted mt-0.5 text-xs">{subtitle}</p>
        </div>
        <ViewSwitch label={`Вид графика «${title}»`} value={view} onChange={onView} />
      </div>

      {toolbar && <div className="mt-3">{toolbar}</div>}

      <div className="mt-3 min-h-[220px]">
        {points.length > 0 ? (
          <Chart
            points={points}
            unit={unit}
            hasShare={hasShare}
            center={center}
            onActive={setActive}
          />
        ) : (
          <p className="hr-chart__muted flex min-h-[220px] items-center justify-center px-6 text-center text-[13px]">
            {emptyText}
          </p>
        )}
      </div>

      <p className="hr-chart__muted mt-3 truncate border-t border-zinc-200 pt-3 text-xs dark:border-th-high">
        {active ? (
          <>
            <span className="hr-chart__strong">{active.label}</span>
            {` — ${describeValue(active, sumValues(points), unit, hasShare)}`}
          </>
        ) : (
          <>
            {footer.label}: <span className="hr-chart__strong">{footer.value}</span>
          </>
        )}
      </p>
    </section>
  );
};
