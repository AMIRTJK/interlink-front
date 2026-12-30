import { cn } from "@shared/lib";

interface IProps {
  value: number;
  total: number;
  label: string;
  className?: string;
}

export const ProgressBar = ({ value, total, label, className }: IProps) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={total}
    aria-valuenow={value}
    className={cn("h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-th-high", className)}
  >
    <div
      className="h-full origin-left rounded-full bg-th-accent-600 transition-transform duration-500 motion-reduce:transition-none"
      style={{ transform: `scaleX(${total > 0 ? value / total : 0})` }}
    />
  </div>
);
