import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FileText,
  ScrollText,
  CalendarCheck,
  Network,
} from "lucide-react";
import { If } from "@shared/ui";
import { cn, useDesignSettings } from "@shared/lib";
import { AppRoutes, getThemeInfo } from "@shared/config";
import { EmployeesIcon } from "./icons";
import { IHrHeaderProps, IHrTab } from "./model";
import "./style.css";

const TABS: IHrTab[] = [
  {
    key: "employees",
    label: "Сотрудники",
    path: AppRoutes.HR_EMPLOYEES,
    Icon: EmployeesIcon,
  },
  {
    key: "documents",
    label: "Документы",
    path: AppRoutes.HR_DOCUMENTS,
    Icon: FileText,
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

      {/* Нижний запас с обратным отступом — под тень вкладок: полоса с прокруткой её обрезает. */}
      <nav
        ref={navRef}
        aria-label="Разделы модуля «Человеческие ресурсы»"
        className="relative -mb-4 overflow-x-auto px-2 pt-2 pb-6 [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden"
      >
        {/* mx-auto, а не justify-center: при переполнении левый край остаётся доступен. */}
        <ul className="mx-auto flex w-max items-center gap-2">
          {TABS.map(({ key, label, path, Icon }) => (
            <li key={key} className="hr-tabs__item">
              <NavLink
                to={path}
                className={({ isActive }) =>
                  cn(
                    "hr-tabs__link relative flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-5 text-sm outline-offset-2 outline-th-accent-500 focus-visible:outline-2",
                    isActive
                      ? cn(
                          "hr-tabs__link--active bg-gradient-to-r font-semibold text-white",
                          gradient,
                        )
                      : "font-medium text-zinc-600 hover:bg-th-accent-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-th-high/50 dark:hover:text-zinc-100",
                  )
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};
