import { cn } from "@shared/lib";
import type { PaneTab } from "./model";

export type TNavigationTab = { key: PaneTab; label: string; count?: number };

interface IProps {
  tabs: TNavigationTab[];
  tab: PaneTab;
  onChange: (tab: PaneTab) => void;
}

export const NavigationTabs = ({ tabs, tab, onChange }: IProps) => (
  <div className="flex items-center gap-1 px-2 pt-2 flex-shrink-0">
    {tabs.map((t) => (
      <button
        key={t.key}
        type="button"
        onClick={() => onChange(t.key)}
        className={cn(
          "flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer",
          tab === t.key
            ? "bg-th-raised text-white"
            : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-th-high",
        )}
      >
        <span>{t.label}</span>
        {t.count !== undefined && t.count > 0 && (
          <span
            className={cn(
              "rounded-full px-1.5 text-[9px] font-bold",
              tab === t.key
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-500 dark:bg-th-high dark:text-slate-400",
            )}
          >
            {t.count}
          </span>
        )}
      </button>
    ))}
  </div>
);
