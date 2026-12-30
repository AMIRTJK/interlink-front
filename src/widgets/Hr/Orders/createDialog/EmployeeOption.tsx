import { Check } from "lucide-react";
import { cn } from "@shared/lib";
import type { IEmployee } from "../../Employees/model";
import { StatusChip } from "../../Employees/parts";
import { isArchived } from "./useEmployeePicker";

interface IProps {
  employee: IEmployee;
  isSelected: boolean;
  isDisabled: boolean;
  onToggle: () => void;
}

/** Сотрудник в списке: вся строка — подпись настоящего чекбокса. */
export const EmployeeOption = ({ employee, isSelected, isDisabled, onToggle }: IProps) => {
  const place = [employee.department, employee.position]
    .filter((value) => value && value !== "—")
    .join(" · ");
  return (
    <label
      className={cn(
        "relative flex min-h-[46px] items-center gap-3 rounded-xl px-2.5 py-1.5 -outline-offset-2 outline-th-accent-500 transition-colors has-focus-visible:outline-2",
        isSelected && "bg-th-accent-100/70 dark:bg-th-accent-900/40",
        isDisabled ? "cursor-default" : "cursor-pointer",
        !isDisabled && !isSelected && "hover:bg-slate-500/10",
        isDisabled && !isSelected && "opacity-55",
      )}
    >
      <input
        type="checkbox"
        checked={isSelected}
        disabled={isDisabled}
        onChange={onToggle}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "grid size-[18px] shrink-0 place-items-center rounded-full border transition-colors",
          isSelected
            ? "border-th-accent-600 bg-th-accent-600 text-white"
            : "border-slate-400 dark:border-slate-500",
        )}
      >
        {isSelected && <Check size={11} strokeWidth={3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium leading-[18px] text-slate-900 dark:text-slate-100">
          {employee.fullName}
        </span>
        <span className="block truncate text-xs leading-4 text-slate-500 dark:text-slate-400">
          {place || "Отдел и должность не указаны"}
        </span>
      </span>
      {isArchived(employee) && <StatusChip status={employee.status} className="shrink-0" />}
    </label>
  );
};
