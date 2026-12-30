import { ChevronDown, TriangleAlert } from "lucide-react";
import type { IEmployee } from "../../Employees/model";
import type { IOrderType } from "../catalog";
import { buildOrderContext, getMissingOrderFields } from "../templates";
import type { TGetRequisites } from "./useOrderRequisites";

interface IProps {
  type: IOrderType;
  employees: IEmployee[];
  fields: { title: string; orderDate: string; basis: string };
  getRequisites: TGetRequisites;
  isRequisitesError: boolean;
}

/** Каких сведений не хватает выбранным сотрудникам. Созданию не мешает. */
export const MissingOrderFields = ({
  type,
  employees,
  fields,
  getRequisites,
  isRequisitesError,
}: IProps) => {
  const rows = employees
    .map((employee) => ({
      id: employee.id,
      name: employee.fullName,
      missing: getMissingOrderFields(
        type.id,
        buildOrderContext(employee, getRequisites(employee.organizationId), fields),
      ),
    }))
    .filter(({ missing }) => missing.length > 0);
  const all = [...new Set(rows.flatMap(({ missing }) => missing))];
  if (all.length === 0) return null;

  const isGroup = employees.length > 1;
  const common = all.filter(
    (field) =>
      rows.length === employees.length && rows.every(({ missing }) => missing.includes(field)),
  );
  const personal = rows
    .map((row) => ({ ...row, missing: row.missing.filter((field) => !common.includes(field)) }))
    .filter(({ missing }) => missing.length > 0);

  return (
    <details className="group rounded-xl border border-amber-300/60 bg-amber-50 text-xs leading-5 text-amber-900 dark:border-amber-800/50 dark:bg-amber-900/25 dark:text-amber-200">
      <summary className="flex cursor-pointer list-none items-start gap-2 rounded-xl px-3 py-2 outline-th-accent-500 focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
        <TriangleAlert size={14} className="mt-[3px] shrink-0" aria-hidden />
        <span className="line-clamp-2 min-w-0 flex-1 group-open:line-clamp-none">
          <b className="font-semibold">
            {isGroup
              ? `Не хватает сведений у ${rows.length} из ${employees.length} сотрудников:`
              : "Не хватает сведений:"}
          </b>{" "}
          {all.join(", ")}.
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
          <span className="max-sm:sr-only">Подробнее</span>
          <ChevronDown
            size={14}
            aria-hidden
            className="mt-[3px] transition-transform group-open:rotate-180 motion-reduce:transition-none sm:mt-0"
          />
        </span>
      </summary>
      <div className="max-h-44 overflow-y-auto px-3 pb-2 pl-[34px]">
        {isGroup && (
          <ul className="mb-1.5 space-y-0.5 wrap-anywhere">
            {common.length > 0 && (
              <li>
                <b className="font-semibold">У всех:</b> {common.join(", ")}
              </li>
            )}
            {personal.map(({ id, name, missing }) => (
              <li key={id}>
                <b className="font-semibold">{name}:</b> {missing.join(", ")}
              </li>
            ))}
          </ul>
        )}
        <p>
          Создать {isGroup ? "приказы" : "приказ"} можно: на месте этих сведений в тексте останутся
          подчёркнутые пропуски. Данные сотрудника заполняются в его карточке, реквизиты и
          руководитель организации — в «Настройках HR».
        </p>
        {isRequisitesError && (
          <p className="mt-1">
            Реквизиты {isGroup ? "части организаций" : "организации"} не загрузились: проверьте связь
            с сервером.
          </p>
        )}
      </div>
    </details>
  );
};
