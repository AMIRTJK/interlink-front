import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface IProps {
  title: string;
  icon: LucideIcon;
  /** Справа от заголовка: чип статуса или счётчик. */
  extra?: ReactNode;
  children: ReactNode;
}

export const PanelSection = ({ title, icon: Icon, extra, children }: IProps) => (
  <section aria-label={title} className="min-w-0 space-y-3">
    <div className="flex items-center justify-between gap-2">
      <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
        <Icon size={16} className="shrink-0 text-th-accent-600 dark:text-th-accent-400" aria-hidden />
        {title}
      </h2>
      {extra}
    </div>
    {children}
  </section>
);

export const SectionCount = ({ count }: { count: number }) => (
  <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{count}</span>
);
