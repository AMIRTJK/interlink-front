import { cn } from "@shared/lib";
import { NoBackendNote } from "../common";
import { hasHireDates } from "./filters";
import type { IEmployee } from "./model";
import { COLUMN_VISIBILITY, COLUMNS } from "./employeesTable/columns";
import { EmployeeRow, type IEmployeeRowActions } from "./employeesTable/EmployeeRow";

interface IProps extends IEmployeeRowActions {
  items: IEmployee[];
}

const HEAD_CLASS = "px-3 py-2 font-medium";

export const EmployeesTable = ({ items, ...actions }: IProps) => {
  const isHireDateMissing = !hasHireDates(items);

  return (
    <div className="ui-glass overflow-hidden rounded-2xl border border-zinc-200 bg-white/40 shadow-sm dark:border-th-high/50 dark:bg-th-raised/90">
      <div className="@container">
        <table className="w-full table-fixed border-collapse text-left text-[13px] text-slate-600 dark:text-slate-300">
          <thead>
            <tr className="h-10 text-slate-500 dark:text-slate-400">
              <th scope="col" className={HEAD_CLASS}>
                Сотрудник
              </th>
              {COLUMNS.map(({ key, title, width }) => (
                <th
                  key={key}
                  scope="col"
                  className={cn(HEAD_CLASS, COLUMN_VISIBILITY[key], width)}
                >
                  <span className="block truncate">{title}</span>
                  {key === "hireDate" && isHireDateMissing && (
                    <NoBackendNote isCompact className="mt-0.5" />
                  )}
                </th>
              ))}
              <th scope="col" className="w-[108px]">
                <span className="sr-only">Действия</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((employee) => (
              <EmployeeRow key={employee.id} employee={employee} {...actions} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
