import { memo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer } from "recharts";
import { ChartEmptyState } from "@shared/ui";
import { AnalyticsChartSwitcher, ChartType } from "../AnalyticsChartSwitcher";
import { CategoricalChart } from "../AnalyticsCharts";
import type { ICategoricalDatum } from "../lib";

interface IProps {
  title: string;
  data: ICategoricalDatum[];
  chartType: ChartType;
  onChartTypeChange: (v: ChartType) => void;
  stroke: string;
  gradId: string;
  emptyText: string;
  onSelect: (datum: ICategoricalDatum) => void;
}

const hasValues = (data: ICategoricalDatum[]) => data.some((d) => d.value > 0);

/** Карточка разбивки задач (статус/приоритет): график и легенда кликабельны. */
export const CategoricalSection = memo(
  ({
    title,
    data,
    chartType,
    onChartTypeChange,
    stroke,
    gradId,
    emptyText,
    onSelect,
  }: IProps) => {
    const handleSelectIndex = useCallback(
      (index: number) => {
        const datum = data[index];
        if (datum && datum.value > 0) onSelect(datum);
      },
      [data, onSelect],
    );

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="group ui-glass-tint rounded-3xl! bg-[#edf1f9]/60! dark:bg-th-raised/60! border-0! shadow-sm! shadow-slate-200/70! dark:shadow-none! p-4! sm:p-5!"
      >
        <div className="relative! flex! items-center! justify-center! min-h-[28px]! mb-2!">
          <h3 className="text-base! font-bold! text-slate-900! dark:text-zinc-100! m-0! text-center! px-20!">
            {title}
          </h3>
          <div className="absolute! right-0! top-1/2! -translate-y-1/2!">
            <AnalyticsChartSwitcher
              current={chartType}
              onChange={onChartTypeChange}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={chartType}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {hasValues(data) ? (
              <ResponsiveContainer width="100%" height={180}>
                <CategoricalChart
                  type={chartType}
                  data={data}
                  stroke={stroke}
                  gradId={gradId}
                  onSelectIndex={handleSelectIndex}
                />
              </ResponsiveContainer>
            ) : (
              <ChartEmptyState text={emptyText} />
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex! flex-wrap! gap-2! mt-2!">
          {data.map((d) => (
            <button
              key={d.key}
              type="button"
              disabled={d.value === 0}
              onClick={() => onSelect(d)}
              aria-label={`Показать задачи: ${d.name}`}
              className="flex! items-center! gap-1.5! px-1.5! py-0.5! rounded-lg! bg-transparent! border-0! transition-colors! duration-150! enabled:cursor-pointer! enabled:hover:bg-zinc-100! dark:enabled:hover:bg-th-high/40! disabled:cursor-default! disabled:opacity-60!"
            >
              <span
                className="w-2! h-2! rounded-full! flex-shrink-0!"
                style={{ background: d.fill }}
              />
              <span className="text-[11px]! font-medium! text-slate-600! dark:text-zinc-400!">
                {d.name}
              </span>
              <span className="text-[11px]! font-bold! text-slate-900! dark:text-zinc-200!">
                {d.value}
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    );
  },
);
