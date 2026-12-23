import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@shared/lib";
import { Tooltip } from "@shared/ui";
import { CABINET_TABS, type ICabinetNavProps } from "../common/model";

export const CabinetNavBorderless = ({
  activeTab,
  gradient,
  unreadCounts,
  onSelect,
  onPreload,
}: ICabinetNavProps) => {
  const navRef = useRef<HTMLElement>(null);
  const isReducedMotion = useReducedMotion();

  // На узком экране активная вкладка может оказаться за краем полосы. Крутим саму
  // полосу: scrollIntoView сдвинул бы заодно и страницу.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    nav.scrollTo({
      left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2,
      behavior: isReducedMotion ? "auto" : "smooth",
    });
  }, [activeTab, isReducedMotion]);

  return (
    <motion.nav
      ref={navRef}
      layoutScroll
      aria-label="Разделы личного кабинета"
      className="relative overflow-x-auto px-2 py-2 [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden"
    >
      {/* mx-auto, а не justify-center: при переполнении левый край остаётся доступен. */}
      <ul className="mx-auto flex w-max items-center gap-1">
        {CABINET_TABS.map(({ key, label, Icon, unreadHint }) => {
          const isActive = activeTab === key;

          return (
            <li key={key}>
              <button
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSelect(key)}
                onPointerEnter={() => onPreload(key)}
                onFocus={() => onPreload(key)}
                className={cn(
                  "relative flex h-10 cursor-pointer items-center whitespace-nowrap rounded-full border-0 px-5 text-sm font-semibold outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2",
                  isActive
                    ? "text-white"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="cabinetTabBorderless"
                    className={cn(
                      "absolute inset-0 rounded-full bg-gradient-to-r shadow-md",
                      gradient,
                    )}
                    transition={
                      isReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", bounce: 0.15, duration: 0.5 }
                    }
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon size={16} />
                  {label}
                  {unreadHint && (unreadCounts[key] ?? 0) > 0 && (
                    <Tooltip title={unreadHint}>
                      <span className="size-1.5 shrink-0 rounded-full bg-rose-500">
                        <span className="sr-only">{unreadHint}</span>
                      </span>
                    </Tooltip>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
};
