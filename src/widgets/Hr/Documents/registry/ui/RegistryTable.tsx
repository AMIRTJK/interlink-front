import { cn } from "@shared/lib";
import type { ISelectedRow } from "../model";
import { COLUMN_VISIBILITY, COLUMNS } from "./columns";
import { RegistryTableRow } from "./RegistryTableRow";

interface IProps {
  rows: ISelectedRow[];
  listSearch: string;
  isIncomplete: boolean;
  /** Чипами показаны не последние документы, а подошедшие под отбор. */
  isSelection: boolean;
}

const HEAD_CLASS = "px-3 py-2 font-medium";

export const RegistryTable = ({ rows, isSelection, ...rowProps }: IProps) => (
  <div className="ui-glass overflow-hidden rounded-2xl border border-zinc-200 bg-white/40 shadow-sm dark:border-th-high/50 dark:bg-th-raised/90">
    <div className="@container">
      <table className="w-full table-fixed border-collapse text-left text-[13px] text-slate-600 dark:text-slate-300">
        <thead>
          <tr className="h-10 text-slate-500 dark:text-slate-400">
            <th scope="col" className={HEAD_CLASS}>
              Сотрудник
            </th>
            {COLUMNS.map(({ key, title, width }) => (
              <th key={key} scope="col" className={cn(HEAD_CLASS, COLUMN_VISIBILITY[key], width)}>
                <span className="block truncate">
                  {key === "recent" && isSelection ? "Подходящие документы" : title}
                </span>
              </th>
            ))}
            <th scope="col" className="hidden w-10 @min-[460px]:table-cell">
              <span className="sr-only">Открыть</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <RegistryTableRow key={row.employee.id} row={row} {...rowProps} />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
