import { useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, LayoutTemplate, Route, type LucideIcon } from "lucide-react";
import { cn } from "@shared/lib";
import { getSettingsTabId, SETTINGS_PANEL_ID, type TSettingsTab } from "./settingsTabsModel";

interface IProps {
  active: TSettingsTab;
  blanksCount: number;
  onSelect: (tab: TSettingsTab) => void;
}

const TABS: { key: TSettingsTab; label: string; icon: LucideIcon }[] = [
  { key: "blanks", label: "Бланки и реквизиты", icon: LayoutTemplate },
  { key: "dictionaries", label: "Справочники", icon: BookOpen },
  { key: "rules", label: "Правила и нумерация", icon: Route },
];

const getNextIndex = (key: string, index: number) => {
  switch (key) {
    case "ArrowRight":
      return (index + 1) % TABS.length;
    case "ArrowLeft":
      return (index - 1 + TABS.length) % TABS.length;
    case "Home":
      return 0;
    case "End":
      return TABS.length - 1;
    default:
      return null;
  }
};

export const SettingsTabs = ({ active, blanksCount, onSelect }: IProps) => {
  const listRef = useRef<HTMLDivElement>(null);
  const isReducedMotion = useReducedMotion();

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const nextIndex = getNextIndex(event.key, index);
    const next = nextIndex === null ? undefined : TABS[nextIndex];
    if (!next) return;
    event.preventDefault();
    listRef.current?.querySelector<HTMLElement>(`#${getSettingsTabId(next.key)}`)?.focus();
    onSelect(next.key);
  };

  return (
    <motion.div
      ref={listRef}
      layoutScroll
      role="tablist"
      aria-label="Разделы настроек"
      className="flex w-full min-w-0 gap-0.5 overflow-x-auto rounded-full bg-slate-500/10 p-1 [scrollbar-width:none] md:w-auto"
    >
      {TABS.map(({ key, label, icon: Icon }, index) => {
        const isActive = key === active;
        return (
          <button
            key={key}
            id={getSettingsTabId(key)}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={isActive ? SETTINGS_PANEL_ID : undefined}
            tabIndex={isActive ? 0 : -1}
            onClick={() => {
              if (!isActive) onSelect(key);
            }}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "relative h-8 shrink-0 cursor-pointer rounded-full px-3 text-[13px] font-medium outline-th-accent-500 transition-colors focus-visible:outline-2",
              isActive
                ? "text-th-accent-700 dark:text-th-accent-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white",
            )}
          >
            {isActive && (
              <motion.span
                layoutId="hr-settings-tab"
                transition={
                  isReducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }
                }
                className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-th-high"
              />
            )}
            <span className="relative flex items-center gap-2 whitespace-nowrap">
              <Icon size={15} aria-hidden />
              {label}
              {key === "blanks" && (
                <span className="rounded-full bg-slate-500/10 px-1.5 text-[11px] tabular-nums">
                  {blanksCount}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </motion.div>
  );
};
