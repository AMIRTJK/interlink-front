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
        className="rounded-3xl! bg-white/70! dark:bg-th-raised/90! backdrop-blur-sm! ui-glass ui-glass--forced border! border-zinc-200! dark:border-th-high/50! p-5!"
      >
        <div className="flex! items-center! justify-between! mb-4!">
          <h3 className="text-sm! font-bold! text-zinc-700! dark:text-zinc-200!">
            {title}
          </h3>
          <AnalyticsChartSwitcher
            current={chartType}
            onChange={onChartTypeChange}
          />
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
              <ResponsiveContainer width="100%" height={220}>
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
              <span className="text-[10px]! text-zinc-500! dark:text-zinc-400!">
                {d.name}
              </span>
              <span className="text-[10px]! font-bold! text-zinc-700! dark:text-zinc-200!">
                {d.value}
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    );
  },
);
