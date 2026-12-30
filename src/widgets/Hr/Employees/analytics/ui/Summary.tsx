import { Sparkles } from "lucide-react";
import { NoBackendNote } from "../../../common";
import { DEMO_LABEL, METRIC_GRADIENTS } from "../model";
import type { IMetric } from "../lib/buildSummary";

interface IProps {
  metrics: IMetric[];
  facts: string[];
}

/** Шесть показателей и строка главных выводов. */
export const Summary = ({ metrics, facts }: IProps) => (
  <>
    <dl className="hr-analytics__metrics hr-analytics__block grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
      {metrics.map(({ key, label, value, hint, ratio, isDemo }, index) => {
        const [from, to] = METRIC_GRADIENTS[index % METRIC_GRADIENTS.length] ?? ["", ""];
        return (
          <div
            key={key}
            className="hr-analytics__card ui-glass-soft flex min-w-0 flex-col rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-th-high dark:bg-th-raised"
          >
            <dt className="text-xs text-slate-600 dark:text-slate-300">{label}</dt>
            <dd className="pt-1.5">
              <span className="block text-2xl font-semibold leading-8 tabular-nums text-slate-800 dark:text-slate-100">
                {value}
              </span>
              <span
                aria-hidden
                className="mt-1.5 block h-1 overflow-hidden rounded-full bg-slate-500/15"
              >
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${ratio * 100}%`,
                    background: `linear-gradient(to right, ${from}, ${to})`,
                  }}
                />
              </span>
              <span className="hr-chart__muted mt-2 block text-[11px] leading-4">{hint}</span>
              {isDemo && (
                <NoBackendNote isCompact className="mt-1.5 max-w-full whitespace-normal!">
                  {DEMO_LABEL}
                </NoBackendNote>
              )}
            </dd>
          </div>
        );
      })}
    </dl>

    <ul aria-label="Главное" className="hr-analytics__block flex flex-wrap gap-2">
      {facts.map((fact) => (
        <li
          key={fact}
          className="hr-analytics__card ui-glass-soft inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs text-slate-700 dark:border-th-high dark:bg-th-raised dark:text-slate-200"
        >
          <Sparkles
            size={13}
            className="shrink-0 text-th-accent-600 dark:text-th-accent-400"
            aria-hidden
          />
          <span className="min-w-0 break-words">{fact}</span>
        </li>
      ))}
    </ul>
  </>
);
