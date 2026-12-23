import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Users,
  KeyRound,
  ScrollText,
  CalendarCheck,
  Network,
} from "lucide-react";
import { If } from "@shared/ui";
import { cn, useDesignSettings } from "@shared/lib";
import { AppRoutes, getThemeInfo } from "@shared/config";
import { IHrHeaderProps, IHrTab } from "./model";

const TABS: IHrTab[] = [
  {
    key: "employees",
    label: "Сотрудники",
    path: AppRoutes.HR_EMPLOYEES,
    Icon: Users,
  },
  {
    key: "access",
    label: "Доступ",
    path: AppRoutes.HR_ACCESS,
    Icon: KeyRound,
  },
  {
    key: "orders",
    label: "Приказы",
    path: AppRoutes.HR_ORDERS,
    Icon: ScrollText,
  },
  {
    key: "timesheet",
    label: "Табель",
    path: AppRoutes.HR_TIMESHEET,
    Icon: CalendarCheck,
  },
  {
    key: "staffing",
    label: "Штатное расписание",
    path: AppRoutes.HR_STAFFING,
    Icon: Network,
  },
];

export const HrHeader = ({ title }: IHrHeaderProps) => {
  const navRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { currentTheme } = useDesignSettings();
  const isReducedMotion = useReducedMotion();
  const { gradient } = getThemeInfo(currentTheme);

  // На узком экране активная вкладка может оказаться за краем полосы. Крутим саму
  // полосу: scrollIntoView сдвинул бы заодно и страницу.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    nav.scrollTo({
      left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2,
    });
  }, [pathname]);

  return (
    <div className="mb-4 shrink-0">
      <If is={!!title}>
        <h1 className="sr-only">{title}</h1>
      </If>

      <motion.nav
        ref={navRef}
        layoutScroll
        aria-label="Разделы модуля «Человеческие ресурсы»"
        className="relative overflow-x-auto px-2 py-2 [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden"
      >
        {/* mx-auto, а не justify-center: при переполнении левый край остаётся доступен. */}
        <ul className="mx-auto flex w-max items-center gap-1">
          {TABS.map(({ key, label, path, Icon }) => (
            <li key={key}>
              <NavLink
                to={path}
                className={({ isActive }) =>
                  cn(
                    "relative flex h-10 items-center whitespace-nowrap rounded-full px-5 text-sm font-semibold outline-offset-2 outline-th-accent-500 transition-colors focus-visible:outline-2",
                    isActive
                      ? "text-white"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="hr-tab-active"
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
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </motion.nav>
    </div>
  );
};
