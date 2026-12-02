import { BarChart3 } from "lucide-react";

interface IProps {
  text: string;
}

/** Пустое состояние на месте графика: высота та же, чтобы карточка не прыгала. */
export const ChartEmptyState = ({ text }: IProps) => (
  <div className="flex flex-col items-center justify-center h-[220px] text-center gap-2">
    <span className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-th-base/60 flex items-center justify-center text-zinc-400 dark:text-slate-500">
      <BarChart3 size={20} aria-hidden />
    </span>
    <p className="text-xs text-zinc-500 dark:text-slate-400 m-0">{text}</p>
  </div>
);
