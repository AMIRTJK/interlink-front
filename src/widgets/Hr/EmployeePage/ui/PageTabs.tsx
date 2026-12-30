import { useEffect, useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@shared/lib";
import { EMPLOYEE_TABS, TAB_ID_PREFIX, TAB_PANEL_ID, type TEmployeeTab } from "../model";

interface IProps {
  active: TEmployeeTab;
  onChange: (tab: TEmployeeTab) => void;
  /** Фон полосы: в окне со своим стеклом второе размытие не нужно. */
  surfaceClassName?: string;
}

const PAGE_SURFACE_CLASS =
  "ui-glass border border-zinc-200 bg-white/40 dark:border-th-high/50 dark:bg-th-raised/90";

const PILL_TRANSITION = { type: "spring", bounce: 0, duration: 0.35 } as const;
const NO_TRANSITION = { duration: 0 };

const getNextIndex = (key: string, index: number): number | null => {
  const last = EMPLOYEE_TABS.length - 1;
  if (key === "ArrowRight") return index === last ? 0 : index + 1;
  if (key === "ArrowLeft") return index === 0 ? last : index - 1;
  if (key === "Home") return 0;
  if (key === "End") return last;
  return null;
};

export const PageTabs = ({
  active,
  onChange,
  surfaceClassName = PAGE_SURFACE_CLASS,
}: IProps) => {
  const listRef = useRef<HTMLDivElement>(null);
  const isReducedMotion = useReducedMotion();

  // На узком экране активная вкладка может оказаться за краем полосы. Крутим саму
  // полосу: scrollIntoView сдвинул бы заодно и страницу.
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !tab) return;
    list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2 });
  }, [active]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = EMPLOYEE_TABS.findIndex((tab) => tab.key === active);
    const nextIndex = getNextIndex(event.key, index);
    const next = nextIndex === null ? undefined : EMPLOYEE_TABS[nextIndex];
    if (!next) return;
    event.preventDefault();
    onChange(next.key);
    document.getElementById(`${TAB_ID_PREFIX}${next.key}`)?.focus({ preventScroll: true });
  };

  return (
    <div className={cn("rounded-xl p-1", surfaceClassName)}>
      <motion.div
        ref={listRef}
        layoutScroll
        role="tablist"
        aria-label="Разделы карточки сотрудника"
        onKeyDown={handleKeyDown}
        className="relative flex gap-1 overflow-x-auto [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden"
      >
        {EMPLOYEE_TABS.map(({ key, label }) => {
          const isActive = key === active;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              id={`${TAB_ID_PREFIX}${key}`}
              aria-selected={isActive}
              aria-controls={isActive ? TAB_PANEL_ID : undefined}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(key)}
              className={cn(
                "relative h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 text-sm font-medium -outline-offset-2 outline-th-accent-500 focus-visible:outline-2",
                isActive
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="employeePageTab"
                  aria-hidden
                  transition={isReducedMotion ? NO_TRANSITION : PILL_TRANSITION}
                  className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-th-higher"
                />
              )}
              <span className="relative">{label}</span>
            </button>
          );
        })}
      </motion.div>
    </div>
  );
};
