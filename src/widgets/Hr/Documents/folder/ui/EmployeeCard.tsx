import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@shared/lib";
import { AppRoutes } from "@shared/config";
import type { IEmployee } from "../../../Employees/model";
import { Avatar, StatusChip } from "../../../Employees/parts";
import { PANEL_CLASS } from "../../../EmployeePage/model";
import { SECONDARY_BUTTON_CLASS } from "../../../Settings/common";
import { formatDocumentsCount } from "../../lib";
import { readDetailsOpen, saveDetailsOpen } from "../session";
import { EmployeeDetails } from "./EmployeeDetails";

interface IProps {
  employee: IEmployee;
  /** `null` — документы ещё загружаются или не загрузились. */
  documentsCount: number | null;
}

export const EmployeeCard = ({ employee, documentsCount }: IProps) => {
  const detailsId = useId();
  const isReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(readDetailsOpen);
  const place = [employee.position, employee.department].filter((part) => part && part !== "—");

  const handleToggle = () => {
    setIsOpen(!isOpen);
    saveDetailsOpen(!isOpen);
  };

  return (
    <section className={cn(PANEL_CLASS, "overflow-hidden")} aria-label="Сотрудник">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
          <Avatar
            e={employee}
            size={84}
            rounded="rounded-[20px]"
            className="border border-white text-2xl dark:border-white/15"
          />
          <div className="min-w-0 flex-1">
            <h2 className="wrap-break-word text-lg font-semibold leading-snug sm:text-xl">
              <Link
                to={AppRoutes.HR_EMPLOYEE.replace(":id", String(employee.id))}
                className="rounded-md text-slate-800 outline-offset-2 outline-th-accent-500 transition-colors hover:text-th-accent-600 focus-visible:outline-2 dark:text-slate-100 dark:hover:text-th-accent-400"
              >
                {employee.fullName}
              </Link>
            </h2>
            {place.length > 0 && (
              <p className="mt-0.5 wrap-break-word text-sm text-slate-500 dark:text-slate-400">
                {place.join(" · ")}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <StatusChip status={employee.status} className="ring-1 ring-inset ring-current/20" />
              {documentsCount !== null && (
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {formatDocumentsCount(documentsCount)}
                </span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isOpen}
          aria-controls={isOpen ? detailsId : undefined}
          className={cn(SECONDARY_BUTTON_CLASS, "shrink-0 self-start sm:self-center")}
        >
          {isOpen ? "Скрыть сведения" : "Подробнее"}
          <ChevronDown
            size={14}
            className={cn(
              "transition-transform duration-200 motion-reduce:transition-none",
              isOpen && "rotate-180",
            )}
            aria-hidden
          />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="details"
            id={detailsId}
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: isReducedMotion ? 0 : 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
          >
            <EmployeeDetails employee={employee} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
